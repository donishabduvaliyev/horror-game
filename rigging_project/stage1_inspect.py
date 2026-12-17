"""Stage 1: Non-destructive inspection of the original Substitute GLB."""
import json
import math
import os
from collections import deque
from pathlib import Path

import bpy
import bmesh
from mathutils import Euler, Matrix, Vector

PROJECT_DIR = Path(__file__).resolve().parent
RAW_GLB = PROJECT_DIR.parent / "assets" / "custom" / "the_substitute_raw.glb"
RENDER_DIR = PROJECT_DIR / "renders" / "stage1_inspect"
METRICS_JSON = PROJECT_DIR / "stage1_metrics.json"
REPORT_MD = PROJECT_DIR / "stage1_inspection_report.md"


def reset_scene() -> None:
    bpy.ops.wm.read_factory_settings(use_empty=True)


def get_mesh_objects():
    return [o for o in bpy.context.scene.objects if o.type == "MESH"]


def world_bbox(mesh_objs):
    mins = Vector((1e9, 1e9, 1e9))
    maxs = Vector((-1e9, -1e9, -1e9))
    for obj in mesh_objs:
        for corner in obj.bound_box:
            wc = obj.matrix_world @ Vector(corner)
            mins.x = min(mins.x, wc.x)
            mins.y = min(mins.y, wc.y)
            mins.z = min(mins.z, wc.z)
            maxs.x = max(maxs.x, wc.x)
            maxs.y = max(maxs.y, wc.y)
            maxs.z = max(maxs.z, wc.z)
    return mins, maxs


def analyze_bmesh_topology(obj: bpy.types.Object) -> dict:
    bm = bmesh.new()
    bm.from_mesh(obj.data)
    bm.verts.ensure_lookup_table()
    bm.edges.ensure_lookup_table()
    bm.faces.ensure_lookup_table()

    vert_count = len(bm.verts)
    edge_count = len(bm.edges)
    face_count = len(bm.faces)
    tris_count = 0
    quads = 0
    tris = 0
    ngons = 0
    zero_area = 0
    for f in bm.faces:
        n = len(f.verts)
        if n == 3:
            tris += 1
            tris_count += 1
        elif n == 4:
            quads += 1
            tris_count += 2
        else:
            ngons += 1
            tris_count += max(1, n - 2)
        if f.calc_area() < 1e-10:
            zero_area += 1

    loose_verts = sum(1 for v in bm.verts if len(v.link_edges) == 0)
    loose_edges = sum(1 for e in bm.edges if len(e.link_faces) == 0)
    boundary_edges = sum(1 for e in bm.edges if len(e.link_faces) == 1)
    non_manifold_edges = sum(1 for e in bm.edges if len(e.link_faces) > 2)
    non_manifold_verts = sum(1 for v in bm.verts if not v.is_manifold)

    # Check whether the 190 islands have coincident seam vertices (spatial hash at 1e-4m)
    grid = {}
    dup_verts_0_1mm = 0
    for v in bm.verts:
        key = (round(v.co.x * 10000), round(v.co.y * 10000), round(v.co.z * 10000))
        if key in grid:
            dup_verts_0_1mm += 1
        else:
            grid[key] = 1

    # Connected vertex islands via BFS
    visited = bytearray(vert_count)
    islands = []
    for start_idx in range(vert_count):
        if visited[start_idx]:
            continue
        q = deque([bm.verts[start_idx]])
        visited[start_idx] = 1
        count = 0
        min_z = 1e9
        max_z = -1e9
        mw = obj.matrix_world
        while q:
            v = q.popleft()
            count += 1
            wz = (mw @ v.co).z
            if wz < min_z:
                min_z = wz
            if wz > max_z:
                max_z = wz
            for e in v.link_edges:
                other = e.other_vert(v)
                if not visited[other.index]:
                    visited[other.index] = 1
                    q.append(other)
        islands.append({"verts": count, "z_min": round(min_z, 4), "z_max": round(max_z, 4)})

    islands.sort(key=lambda x: x["verts"], reverse=True)
    uv_layers = [uv.name for uv in obj.data.uv_layers]
    v_cols = [ca.name for ca in obj.data.color_attributes]
    shape_keys = [kb.name for kb in obj.data.shape_keys.key_blocks] if obj.data.shape_keys else []
    vgroups = [vg.name for vg in obj.vertex_groups]

    bm.free()
    return {
        "name": obj.name,
        "vertices": vert_count,
        "edges": edge_count,
        "faces": face_count,
        "triangles": tris_count,
        "tris_faces": tris,
        "quad_faces": quads,
        "ngon_faces": ngons,
        "zero_area_faces": zero_area,
        "loose_vertices": loose_verts,
        "loose_edges": loose_edges,
        "boundary_edges": boundary_edges,
        "non_manifold_edges": non_manifold_edges,
        "non_manifold_vertices": non_manifold_verts,
        "coincident_seam_verts_0_1mm": dup_verts_0_1mm,
        "island_count": len(islands),
        "largest_islands": islands[:10],
        "uv_layers": uv_layers,
        "color_attributes": v_cols,
        "shape_keys": shape_keys,
        "vertex_groups": vgroups,
    }


def analyze_anatomy_and_orientation(mesh_objs, mins: Vector, maxs: Vector) -> dict:
    """Slice height bands to identify head, torso, arms, hands, fingers, legs, and facing axis."""
    size = maxs - mins
    h = max(1e-5, size.z)
    cx = (mins.x + maxs.x) * 0.5
    cy = (mins.y + maxs.y) * 0.5

    # Inspect horizontal extent across 20 height bands
    bands = [{"count": 0, "min_x": 1e9, "max_x": -1e9, "min_y": 1e9, "max_y": -1e9} for _ in range(20)]
    toe_pts = []
    ankle_pts = []
    hand_pts_l = []
    hand_pts_r = []
    crotch_center_hits = 0

    for obj in mesh_objs:
        mw = obj.matrix_world
        for v in obj.data.vertices:
            wp = mw @ v.co
            rz = (wp.z - mins.z) / h
            bi = max(0, min(19, int(rz * 20)))
            b = bands[bi]
            b["count"] += 1
            b["min_x"] = min(b["min_x"], wp.x)
            b["max_x"] = max(b["max_x"], wp.x)
            b["min_y"] = min(b["min_y"], wp.y)
            b["max_y"] = max(b["max_y"], wp.y)

            if 0.0 <= rz <= 0.055:
                toe_pts.append(wp)
            elif 0.09 <= rz <= 0.15:
                ankle_pts.append(wp)

            if 0.25 <= rz <= 0.45 and abs(wp.x - cx) < size.x * 0.03:
                crotch_center_hits += 1

    # Detect lateral reach (arms/hands) vs torso width
    band_summary = []
    for i, b in enumerate(bands):
        if b["count"] == 0:
            continue
        band_summary.append({
            "z_pct": f"{i*5}-{(i+1)*5}%",
            "verts": b["count"],
            "width_x": round(b["max_x"] - b["min_x"], 3),
            "depth_y": round(b["max_y"] - b["min_y"], 3),
            "x_range": [round(b["min_x"], 3), round(b["max_x"], 3)],
            "y_range": [round(b["min_y"], 3), round(b["max_y"], 3)],
        })

    # Estimate facing vector from foot/toe overhang vs ankle centroid
    facing_axis = "unknown"
    if toe_pts and ankle_pts:
        avg_toe_x = sum(p.x for p in toe_pts) / len(toe_pts)
        avg_toe_y = sum(p.y for p in toe_pts) / len(toe_pts)
        avg_ank_x = sum(p.x for p in ankle_pts) / len(ankle_pts)
        avg_ank_y = sum(p.y for p in ankle_pts) / len(ankle_pts)
        dx = avg_toe_x - avg_ank_x
        dy = avg_toe_y - avg_ank_y
        if abs(dy) >= abs(dx):
            facing_axis = "+Y" if dy > 0 else "-Y"
        else:
            facing_axis = "+X" if dx > 0 else "-X"

    # Collect hand vertices (outermost Y-span in 28%..55% height range, since armspan is along Y)
    outer_thresh = size.y * 0.34
    for obj in mesh_objs:
        mw = obj.matrix_world
        for v in obj.data.vertices:
            wp = mw @ v.co
            rz = (wp.z - mins.z) / h
            if 0.28 <= rz <= 0.55:
                dy = wp.y - cy
                if dy > outer_thresh:
                    hand_pts_r.append(wp)
                elif dy < -outer_thresh:
                    hand_pts_l.append(wp)

    # Check crotch/leg separation gap along Y between z=12%..38%
    crotch_min_gap_y = 0.0
    left_leg_max_y = -1e9
    right_leg_min_y = 1e9
    for obj in mesh_objs:
        mw = obj.matrix_world
        for v in obj.data.vertices:
            wp = mw @ v.co
            rz = (wp.z - mins.z) / h
            if 0.12 <= rz <= 0.30:
                if wp.y < cy and wp.y > left_leg_max_y:
                    left_leg_max_y = wp.y
                elif wp.y >= cy and wp.y < right_leg_min_y:
                    right_leg_min_y = wp.y
    if right_leg_min_y < 1e8 and left_leg_max_y > -1e8:
        crotch_min_gap_y = round(right_leg_min_y - left_leg_max_y, 4)

    return {
        "facing_estimate_from_feet": facing_axis,
        "crotch_centerline_verts_25_45pct": crotch_center_hits,
        "leg_gap_y_12_30pct_m": crotch_min_gap_y,
        "left_outer_arm_hand_verts": len(hand_pts_l),
        "right_outer_arm_hand_verts": len(hand_pts_r),
        "bands": band_summary,
    }


def analyze_materials() -> list:
    mats = []
    for mat in bpy.data.materials:
        textures = []
        if mat.node_tree:
            for node in mat.node_tree.nodes:
                if node.type == "TEX_IMAGE" and node.image:
                    img = node.image
                    linked_to = []
                    for out in node.outputs:
                        for link in out.links:
                            linked_to.append(f"{out.name}->{link.to_node.name}.{link.to_socket.name}")
                    textures.append({
                        "image_name": img.name,
                        "size": [img.size[0], img.size[1]],
                        "channels": img.channels,
                        "colorspace": img.colorspace_settings.name,
                        "packed": bool(img.packed_file),
                        "links": linked_to,
                    })
        mats.append({
            "name": mat.name,
            "has_node_tree": bool(mat.node_tree),
            "textures": textures,
        })
    return mats


def configure_render_engine() -> str:
    engines = ["BLENDER_EEVEE_NEXT", "BLENDER_EEVEE", "CYCLES"]
    available = {e.identifier for e in bpy.types.RenderSettings.bl_rna.properties["engine"].enum_items}
    chosen = "CYCLES"
    for cand in engines:
        if cand in available:
            chosen = cand
            break
    scene = bpy.context.scene
    scene.render.engine = chosen
    if chosen == "CYCLES":
        scene.cycles.samples = 48
        scene.cycles.use_denoising = True
    scene.render.resolution_x = 1200
    scene.render.resolution_y = 1400
    scene.render.image_settings.file_format = "PNG"
    return chosen


def setup_studio_lighting(center: Vector, height: float) -> None:
    scene = bpy.context.scene
    world = bpy.data.worlds.new("InspectWorld")
    scene.world = world
    bg = world.node_tree.nodes.get("Background") if world.node_tree else None
    if bg:
        bg.inputs[0].default_value = (0.08, 0.085, 0.095, 1.0)
        bg.inputs[1].default_value = 0.7

    def add_area(name: str, loc: tuple, energy: float, color: tuple, size: float) -> None:
        light_data = bpy.data.lights.new(name=name, type="AREA")
        light_data.energy = energy * (height ** 2)
        light_data.color = color
        light_data.size = size * height
        light_obj = bpy.data.objects.new(name=name, object_data=light_data)
        light_obj.location = Vector(loc)
        direction = (center - light_obj.location).normalized()
        light_obj.rotation_euler = direction.to_track_quat("-Z", "Y").to_euler()
        scene.collection.objects.link(light_obj)

    add_area("KeyLight", (center.x + height * 1.4, center.y - height * 1.8, center.z + height * 0.9), 55.0, (1.0, 0.96, 0.92), 1.4)
    add_area("FillLight", (center.x - height * 1.6, center.y - height * 1.4, center.z + height * 0.4), 24.0, (0.76, 0.85, 1.0), 1.8)
    add_area("RimLight", (center.x, center.y + height * 1.9, center.z + height * 0.8), 42.0, (0.90, 0.95, 1.0), 1.5)


def look_at(cam_obj: bpy.types.Object, pos: Vector, target: Vector, lens_mm: float = 52.0) -> None:
    cam_obj.location = pos
    cam_obj.data.lens = lens_mm
    direction = (target - pos).normalized()
    cam_obj.rotation_euler = direction.to_track_quat("-Z", "Y").to_euler()


def render_views(mins: Vector, maxs: Vector, facing_axis: str) -> list:
    RENDER_DIR.mkdir(parents=True, exist_ok=True)
    size = maxs - mins
    h = max(0.1, size.z)
    cx = (mins.x + maxs.x) * 0.5
    cy = (mins.y + maxs.y) * 0.5
    center = Vector((cx, cy, mins.z + h * 0.51))

    # Determine vector pointing OUTWARD from character's front
    front_dir_map = {
        "+Y": Vector((0, 1, 0)),
        "-Y": Vector((0, -1, 0)),
        "+X": Vector((1, 0, 0)),
        "-X": Vector((-1, 0, 0)),
    }
    fwd = front_dir_map.get(facing_axis, Vector((0, -1, 0)))
    right = fwd.cross(Vector((0, 0, 1))).normalized()
    dist = h * 1.65

    cam_data = bpy.data.cameras.new("InspectCam")
    cam_data.clip_start = 0.01
    cam_data.clip_end = 500.0
    cam_obj = bpy.data.objects.new("InspectCam", cam_data)
    bpy.context.scene.collection.objects.link(cam_obj)
    bpy.context.scene.camera = cam_obj

    right_hand_tgt = Vector((cx, cy - size.y * 0.42, mins.z + h * 0.39))
    left_hand_tgt = Vector((cx, cy + size.y * 0.42, mins.z + h * 0.39))
    feet_tgt = Vector((cx + 0.02, cy, mins.z + h * 0.04))

    views = [
        ("01_front.png", center + fwd * dist, center, 50.0),
        ("02_side_right.png", center + right * dist, center, 50.0),
        ("03_three_quarter.png", center + (fwd * 0.78 + right * 0.62).normalized() * dist, center, 50.0),
        ("04_back.png", center - fwd * dist, center, 50.0),
        (
            "05_closeup_head.png",
            Vector((cx, cy, mins.z + h * 0.89)) + (fwd * 0.92 + right * 0.38).normalized() * (h * 0.42),
            Vector((cx, cy, mins.z + h * 0.88)),
            65.0,
        ),
        (
            "06_closeup_hand_right.png",
            right_hand_tgt + (fwd * 0.88 + right * 0.42 + Vector((0, 0, 0.14))).normalized() * (h * 0.34),
            right_hand_tgt,
            60.0,
        ),
        (
            "07_closeup_hand_left.png",
            left_hand_tgt + (fwd * 0.88 - right * 0.42 + Vector((0, 0, 0.14))).normalized() * (h * 0.34),
            left_hand_tgt,
            60.0,
        ),
        (
            "08_closeup_feet.png",
            feet_tgt + (fwd * 0.86 + right * 0.44 + Vector((0, 0, 0.25))).normalized() * (h * 0.42),
            feet_tgt,
            56.0,
        ),
    ]

    rendered = []
    for fname, pos, tgt, lens in views:
        out_path = RENDER_DIR / fname
        look_at(cam_obj, pos, tgt, lens)
        bpy.context.scene.render.filepath = str(out_path)
        bpy.ops.render.render(write_still=True)
        rendered.append(str(out_path))
    return rendered


def main() -> None:
    if not RAW_GLB.exists():
        raise FileNotFoundError(f"Original GLB not found: {RAW_GLB}")

    reset_scene()
    bpy.ops.import_scene.gltf(filepath=str(RAW_GLB))
    bpy.context.view_layer.update()

    all_objs = [
        {
            "name": o.name,
            "type": o.type,
            "parent": o.parent.name if o.parent else None,
            "location": [round(float(x), 4) for x in o.location],
            "rotation_euler_deg": [round(math.degrees(float(a)), 2) for a in o.rotation_euler],
            "scale": [round(float(x), 4) for x in o.scale],
        }
        for o in bpy.context.scene.objects
    ]
    armatures = [o.name for o in bpy.context.scene.objects if o.type == "ARMATURE"]
    mesh_objs = get_mesh_objects()
    mins, maxs = world_bbox(mesh_objs)
    dims = maxs - mins

    mesh_reports = [analyze_bmesh_topology(m) for m in mesh_objs]
    anatomy = analyze_anatomy_and_orientation(mesh_objs, mins, maxs)
    materials = analyze_materials()
    engine = configure_render_engine()

    # Adjust studio key light position toward detected front side
    h = max(0.1, dims.z)
    center = Vector(((mins.x + maxs.x) * 0.5, (mins.y + maxs.y) * 0.5, mins.z + h * 0.51))
    setup_studio_lighting(center, h)
    # Orient studio lights accurately toward front direction
    fwd_map = {"+Y": Vector((0, 1, 0)), "-Y": Vector((0, -1, 0)), "+X": Vector((1, 0, 0)), "-X": Vector((-1, 0, 0))}
    fwd = fwd_map.get(anatomy["facing_estimate_from_feet"], Vector((0, -1, 0)))
    right = fwd.cross(Vector((0, 0, 1))).normalized()
    for lname, vec, mult in [
        ("KeyLight", (fwd * 1.6 + right * 1.1 + Vector((0, 0, 0.7))), 1.0),
        ("FillLight", (fwd * 1.4 - right * 1.5 + Vector((0, 0, 0.3))), 1.0),
        ("RimLight", (-fwd * 1.8 + Vector((0, 0, 0.8))), 1.0),
    ]:
        lobj = bpy.data.objects.get(lname)
        if lobj:
            lobj.location = center + vec * (h * mult)
            lobj.rotation_euler = (center - lobj.location).normalized().to_track_quat("-Z", "Y").to_euler()

    renders = render_views(mins, maxs, anatomy["facing_estimate_from_feet"])

    metrics = {
        "source_glb": str(RAW_GLB),
        "source_size_bytes": RAW_GLB.stat().st_size,
        "render_engine": engine,
        "existing_armatures": armatures,
        "scene_objects": all_objs,
        "world_bounds_min": [round(float(x), 4) for x in mins],
        "world_bounds_max": [round(float(x), 4) for x in maxs],
        "world_dimensions_m": [round(float(x), 4) for x in dims],
        "meshes": mesh_reports,
        "materials": materials,
        "anatomy": anatomy,
        "renders": renders,
    }
    METRICS_JSON.write_text(json.dumps(metrics, indent=2), encoding="utf-8")
    print(f"STAGE1_INSPECT_OK: tris={sum(m['triangles'] for m in mesh_reports)}, armatures={len(armatures)}, dims={metrics['world_dimensions_m']}")


if __name__ == "__main__":
    main()
