"""Stage 2: Preserve original mesh and create an optimized, seam-welded, proportion-accurate deformation mesh."""
import json
import math
from collections import deque
from pathlib import Path

import bpy
import bmesh
from mathutils import Euler, Vector

PROJECT_DIR = Path(__file__).resolve().parent
RAW_GLB = PROJECT_DIR.parent / "assets" / "custom" / "the_substitute_raw.glb"
BLEND_OUT = PROJECT_DIR / "substitute_stage2_optimized.blend"
RENDER_DIR = PROJECT_DIR / "renders" / "stage2_optimize"
METRICS_JSON = PROJECT_DIR / "stage2_metrics.json"
REPORT_MD = PROJECT_DIR / "stage2_optimization_report.md"

TARGET_HEIGHT_M = 2.10
TARGET_TRIS = 60000


def ensure_collection(name: str, parent=None) -> bpy.types.Collection:
    col = bpy.data.collections.get(name)
    if col is None:
        col = bpy.data.collections.new(name)
        (parent or bpy.context.scene.collection).children.link(col)
    return col


def link_exclusively(obj: bpy.types.Object, col: bpy.types.Collection) -> None:
    for c in list(obj.users_collection):
        c.objects.unlink(obj)
    col.objects.link(obj)


def select_only(objs) -> None:
    bpy.ops.object.select_all(action="DESELECT")
    for o in objs:
        o.select_set(True)
    if objs:
        bpy.context.view_layer.objects.active = objs[0]


def world_bounds(obj: bpy.types.Object):
    mins = Vector((1e9, 1e9, 1e9))
    maxs = Vector((-1e9, -1e9, -1e9))
    for c in obj.bound_box:
        wc = obj.matrix_world @ Vector(c)
        mins.x = min(mins.x, wc.x)
        mins.y = min(mins.y, wc.y)
        mins.z = min(mins.z, wc.z)
        maxs.x = max(maxs.x, wc.x)
        maxs.y = max(maxs.y, wc.y)
        maxs.z = max(maxs.z, wc.z)
    return mins, maxs


def measure_bmesh(obj: bpy.types.Object) -> dict:
    bm = bmesh.new()
    bm.from_mesh(obj.data)
    bm.verts.ensure_lookup_table()
    bm.edges.ensure_lookup_table()
    bm.faces.ensure_lookup_table()

    tris = sum(max(1, len(f.verts) - 2) for f in bm.faces)
    loose_v = sum(1 for v in bm.verts if len(v.link_edges) == 0)
    loose_e = sum(1 for e in bm.edges if len(e.link_faces) == 0)
    boundary_e = sum(1 for e in bm.edges if len(e.link_faces) == 1)
    non_manifold_e = sum(1 for e in bm.edges if len(e.link_faces) > 2)
    non_manifold_v = sum(1 for v in bm.verts if not v.is_manifold)

    visited = bytearray(len(bm.verts))
    islands = []
    for idx in range(len(bm.verts)):
        if visited[idx]:
            continue
        q = deque([bm.verts[idx]])
        visited[idx] = 1
        cnt = 0
        while q:
            v = q.popleft()
            cnt += 1
            for e in v.link_edges:
                ov = e.other_vert(v)
                if not visited[ov.index]:
                    visited[ov.index] = 1
                    q.append(ov)
        islands.append(cnt)
    islands.sort(reverse=True)
    res = {
        "vertices": len(bm.verts),
        "edges": len(bm.edges),
        "faces": len(bm.faces),
        "triangles": tris,
        "loose_vertices": loose_v,
        "loose_edges": loose_e,
        "boundary_edges": boundary_e,
        "non_manifold_edges": non_manifold_e,
        "non_manifold_vertices": non_manifold_v,
        "island_count": len(islands),
        "top_islands": islands[:8],
    }
    bm.free()
    return res


def weld_seams_and_clean_debris(obj: bpy.types.Object) -> dict:
    """Weld coincident Tripo UV-patch seam vertices and drop tiny floating debris (< 80 verts)."""
    bm = bmesh.new()
    bm.from_mesh(obj.data)
    bm.verts.ensure_lookup_table()
    bm.edges.ensure_lookup_table()
    bm.faces.ensure_lookup_table()

    verts_before = len(bm.verts)
    # 0.25mm in 2.10m scale welds only duplicate patch-seam verts without pinching thin features
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=0.00025)
    bm.verts.ensure_lookup_table()
    bm.edges.ensure_lookup_table()
    bm.faces.ensure_lookup_table()
    verts_after_weld = len(bm.verts)

    # Remove tiny disconnected floating specks (< 80 verts, < 5cm span)
    visited = bytearray(len(bm.verts))
    debris_verts = []
    removed_islands = []
    for idx in range(len(bm.verts)):
        if visited[idx]:
            continue
        q = deque([bm.verts[idx]])
        visited[idx] = 1
        comp = []
        bmin = Vector((1e9, 1e9, 1e9))
        bmax = Vector((-1e9, -1e9, -1e9))
        while q:
            v = q.popleft()
            comp.append(v)
            bmin.x, bmin.y, bmin.z = min(bmin.x, v.co.x), min(bmin.y, v.co.y), min(bmin.z, v.co.z)
            bmax.x, bmax.y, bmax.z = max(bmax.x, v.co.x), max(bmax.y, v.co.y), max(bmax.z, v.co.z)
            for e in v.link_edges:
                ov = e.other_vert(v)
                if not visited[ov.index]:
                    visited[ov.index] = 1
                    q.append(ov)
        span = (bmax - bmin).length
        if len(comp) < 80 and span < 0.06:
            debris_verts.extend(comp)
            removed_islands.append({"verts": len(comp), "span_m": round(float(span), 4), "z": round(float(bmin.z), 3)})

    if debris_verts:
        bmesh.ops.delete(bm, geom=debris_verts, context="VERTS")

    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.to_mesh(obj.data)
    bm.free()
    obj.data.update()
    return {
        "verts_before_weld": verts_before,
        "verts_after_weld": verts_after_weld,
        "seam_verts_welded": verts_before - verts_after_weld,
        "removed_debris_islands": removed_islands,
    }


def fix_non_manifold_and_degenerate(obj: bpy.types.Object) -> dict:
    """Resolve any tiny interior fin / non-manifold edges left after seam welding or collapse."""
    bm = bmesh.new()
    bm.from_mesh(obj.data)
    bm.verts.ensure_lookup_table()
    bm.edges.ensure_lookup_table()
    bm.faces.ensure_lookup_table()

    bmesh.ops.dissolve_degenerate(bm, dist=0.0001, edges=bm.edges)
    bm.verts.ensure_lookup_table()
    bm.edges.ensure_lookup_table()
    bm.faces.ensure_lookup_table()

    # Delete tiny interior fin faces on non-manifold (>2 face) edges so Bone Heat stays clean
    removed_fin_faces = 0
    for _pass in range(4):
        bad_edges = [e for e in bm.edges if len(e.link_faces) > 2]
        if not bad_edges:
            break
        fin_faces = set()
        for e in bad_edges:
            faces_sorted = sorted(e.link_faces, key=lambda f: f.calc_area())
            for f in faces_sorted[: len(faces_sorted) - 2]:
                fin_faces.add(f)
        if not fin_faces:
            break
        removed_fin_faces += len(fin_faces)
        bmesh.ops.delete(bm, geom=list(fin_faces), context="FACES")
        bm.verts.ensure_lookup_table()
        bm.edges.ensure_lookup_table()
        bm.faces.ensure_lookup_table()

    loose_verts = [v for v in bm.verts if len(v.link_edges) == 0]
    if loose_verts:
        bmesh.ops.delete(bm, geom=loose_verts, context="VERTS")

    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.to_mesh(obj.data)
    bm.free()
    obj.data.update()
    return {"removed_fin_faces": removed_fin_faces, "removed_loose_verts": len(loose_verts)}


def build_detail_protection_group(obj: bpy.types.Object, height_m: float, width_x: float) -> None:
    """Protect head/face, hands/fingers, toes/feet, joints, and coat silhouette mildly after Pass 1."""
    vg = obj.vertex_groups.new(name="DetailProtect")
    half_w = width_x * 0.5
    for v in obj.data.vertices:
        z = v.co.z / height_m
        ax = abs(v.co.x)
        w = 0.45  # keeps torso ribs, coat folds & trousers clean

        if z >= 0.78:
            w = 1.0  # head, fissure, teeth & jaw
        elif 0.25 <= z <= 0.56 and ax >= half_w * 0.44:
            w = 1.0  # hands & fingers
        elif z <= 0.08:
            w = 0.78  # bare feet & toes
        elif 0.62 <= z < 0.78:
            w = 0.70  # clavicles, lapels & shoulders
        elif 0.44 <= z < 0.64 and ax >= half_w * 0.30:
            w = 0.68  # elbows & forearms
        elif 0.08 < z <= 0.28:
            w = 0.55  # knees & ankles

        vg.add([v.index], w, "REPLACE")


def configure_studio_render(engine_candidates=("BLENDER_EEVEE_NEXT", "BLENDER_EEVEE", "CYCLES")) -> None:
    available = {e.identifier for e in bpy.types.RenderSettings.bl_rna.properties["engine"].enum_items}
    chosen = "CYCLES"
    for c in engine_candidates:
        if c in available:
            chosen = c
            break
    scene = bpy.context.scene
    scene.render.engine = chosen
    scene.render.resolution_x = 1440
    scene.render.resolution_y = 1100
    scene.render.image_settings.file_format = "PNG"

    world = bpy.data.worlds.new("CompareWorld")
    scene.world = world
    bg = world.node_tree.nodes.get("Background") if world.node_tree else None
    if bg:
        bg.inputs[0].default_value = (0.08, 0.085, 0.095, 1.0)
        bg.inputs[1].default_value = 0.75

    def add_area(name: str, loc: tuple, target: Vector, energy: float, color: tuple, size: float) -> None:
        ld = bpy.data.lights.new(name=name, type="AREA")
        ld.energy = energy
        ld.color = color
        ld.size = size
        lo = bpy.data.objects.new(name, ld)
        lo.location = Vector(loc)
        lo.rotation_euler = (target - lo.location).normalized().to_track_quat("-Z", "Y").to_euler()
        scene.collection.objects.link(lo)

    center = Vector((0.0, 0.0, 1.08))
    add_area("Key", (1.6, -4.0, 2.8), center, 260.0, (1.0, 0.96, 0.92), 2.8)
    add_area("Fill", (-2.2, -3.5, 2.0), center, 130.0, (0.78, 0.86, 1.0), 3.4)
    add_area("Rim", (0.0, 3.8, 2.9), center, 220.0, (0.90, 0.95, 1.0), 3.0)


def render_side_by_side_comparisons(orig_obj: bpy.types.Object, opt_obj: bpy.types.Object) -> list:
    RENDER_DIR.mkdir(parents=True, exist_ok=True)
    orig_obj.hide_render = False
    orig_obj.hide_set(False)
    opt_obj.hide_render = False
    opt_obj.hide_set(False)

    orig_saved = orig_obj.location.copy()
    opt_saved = opt_obj.location.copy()

    cam_data = bpy.data.cameras.new("CompareCam")
    cam_data.clip_start = 0.01
    cam_obj = bpy.data.objects.new("CompareCam", cam_data)
    bpy.context.scene.collection.objects.link(cam_obj)
    bpy.context.scene.camera = cam_obj

    def shoot(fname: str, pos: tuple, tgt: tuple, lens: float = 52.0) -> str:
        cam_obj.location = Vector(pos)
        cam_obj.data.lens = lens
        cam_obj.rotation_euler = (Vector(tgt) - Vector(pos)).normalized().to_track_quat("-Z", "Y").to_euler()
        out = RENDER_DIR / fname
        bpy.context.scene.render.filepath = str(out)
        bpy.ops.render.render(write_still=True)
        return str(out)

    renders = []
    # 1. Front & 3/4 (Original left at X=-0.92, Optimized right at X=+0.92; front is -Y)
    orig_obj.location = Vector((-0.92, 0.0, 0.0))
    opt_obj.location = Vector((0.92, 0.0, 0.0))
    bpy.context.view_layer.update()
    renders.append(shoot("01_compare_front.png", (0.0, -5.0, 1.08), (0.0, 0.0, 1.05), 44.0))
    renders.append(shoot("02_compare_3q.png", (2.3, -4.5, 1.25), (0.0, 0.0, 1.05), 44.0))

    # 3. Side profile (Original rear at Y=+0.52, Optimized front at Y=-0.52, camera on Right side -X)
    orig_obj.location = Vector((0.0, 0.52, 0.0))
    opt_obj.location = Vector((0.0, -0.52, 0.0))
    bpy.context.view_layer.update()
    renders.append(shoot("03_compare_side.png", (-4.8, 0.0, 1.08), (0.0, 0.0, 1.05), 46.0))

    # 4. Head macro comparison
    orig_obj.location = Vector((-0.24, 0.0, 0.0))
    opt_obj.location = Vector((0.24, 0.0, 0.0))
    bpy.context.view_layer.update()
    renders.append(shoot("04_compare_head.png", (0.0, -1.25, 1.88), (0.0, 0.0, 1.86), 58.0))

    # 5. Right hand macro comparison (Right hand is around X = -0.74 in local centered pose)
    orig_obj.location = Vector((0.52, 0.0, 0.0))   # right hand lands at X = -0.22
    opt_obj.location = Vector((0.96, 0.0, 0.0))    # right hand lands at X = +0.22
    bpy.context.view_layer.update()
    renders.append(shoot("05_compare_hand_right.png", (0.0, -1.15, 0.86), (0.0, 0.0, 0.82), 56.0))

    # 6. Feet macro comparison
    orig_obj.location = Vector((-0.34, 0.0, 0.0))
    opt_obj.location = Vector((0.34, 0.0, 0.0))
    bpy.context.view_layer.update()
    renders.append(shoot("06_compare_feet.png", (0.0, -1.65, 0.35), (0.0, 0.0, 0.14), 52.0))

    orig_obj.location = orig_saved
    opt_obj.location = opt_saved
    orig_obj.hide_render = True
    orig_obj.hide_set(True)
    bpy.data.objects.remove(cam_obj, do_unlink=True)
    bpy.context.view_layer.update()
    return renders


def main() -> None:
    if not RAW_GLB.exists():
        raise FileNotFoundError(RAW_GLB)

    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=str(RAW_GLB))
    bpy.context.view_layer.update()

    ref_col = ensure_collection("00_Original_Reference")
    def_col = ensure_collection("01_Deform_Mesh")

    meshes = [o for o in bpy.context.scene.objects if o.type == "MESH"]
    if len(meshes) != 1:
        raise RuntimeError(f"Expected 1 mesh in original GLB, got {len(meshes)}")
    orig_obj = meshes[0]
    select_only([orig_obj])
    bpy.ops.object.parent_clear(type="CLEAR_KEEP_TRANSFORM")
    for empty in [o for o in list(bpy.context.scene.objects) if o.type == "EMPTY"]:
        bpy.data.objects.remove(empty, do_unlink=True)

    # IMPORTANT: Set rotation_mode = 'XYZ' before rotating (glTF imports as QUATERNION!)
    orig_obj.rotation_mode = "XYZ"
    orig_obj.rotation_euler = Euler((0.0, 0.0, -math.pi * 0.5), "XYZ")
    bpy.context.view_layer.update()

    mins, maxs = world_bounds(orig_obj)
    scale = TARGET_HEIGHT_M / max(0.01, maxs.z - mins.z)
    orig_obj.scale = (scale, scale, scale)
    bpy.context.view_layer.update()

    mins, maxs = world_bounds(orig_obj)
    orig_obj.location = Vector((-((mins.x + maxs.x) * 0.5), -((mins.y + maxs.y) * 0.5), -mins.z))
    bpy.context.view_layer.update()

    select_only([orig_obj])
    bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
    orig_obj.name = "Substitute_Original_Ref"
    orig_obj.data.name = "Substitute_Original_Ref_Mesh"
    link_exclusively(orig_obj, ref_col)

    orig_metrics = measure_bmesh(orig_obj)
    orig_mins, orig_maxs = world_bounds(orig_obj)
    orig_dims = orig_maxs - orig_mins

    # Duplicate into Substitute_Deform
    opt_obj = orig_obj.copy()
    opt_obj.data = orig_obj.data.copy()
    opt_obj.name = "Substitute_Deform"
    opt_obj.data.name = "Substitute_Deform_Mesh"
    link_exclusively(opt_obj, def_col)

    weld_report = weld_seams_and_clean_debris(opt_obj)
    welded_metrics = measure_bmesh(opt_obj)

    # Pass 1: Uniform proportional collapse (1.47M -> ~147k) so torso/legs/feet stay evenly tessellated
    dec1 = opt_obj.modifiers.new(name="Pass1Uniform", type="DECIMATE")
    dec1.decimate_type = "COLLAPSE"
    dec1.ratio = 0.10
    dec1.use_collapse_triangulate = True
    select_only([opt_obj])
    bpy.ops.object.modifier_apply(modifier=dec1.name)

    # Pass 2: Mild detail-weighted collapse (~147k -> ~73k) preserving extra fidelity on face & hands
    build_detail_protection_group(opt_obj, float(orig_dims.z), float(orig_dims.x))
    mid_tris = len(opt_obj.data.polygons)
    ratio = max(0.35, min(0.75, 72000 / max(1, mid_tris)))
    dec2 = opt_obj.modifiers.new(name="Pass2DetailProtect", type="DECIMATE")
    dec2.decimate_type = "COLLAPSE"
    dec2.ratio = ratio
    dec2.vertex_group = "DetailProtect"
    dec2.invert_vertex_group = True
    dec2.vertex_group_factor = 0.35
    dec2.use_collapse_triangulate = True
    select_only([opt_obj])
    bpy.ops.object.modifier_apply(modifier=dec2.name)

    vg = opt_obj.vertex_groups.get("DetailProtect")
    if vg:
        opt_obj.vertex_groups.remove(vg)

    clean_report = fix_non_manifold_and_degenerate(opt_obj)
    for poly in opt_obj.data.polygons:
        poly.use_smooth = True

    opt_metrics = measure_bmesh(opt_obj)
    opt_mins, opt_maxs = world_bounds(opt_obj)
    opt_dims = opt_maxs - opt_mins

    for img in bpy.data.images:
        if img.size[0] > 0 and not img.packed_file:
            try:
                img.pack()
            except Exception:
                pass

    configure_studio_render()
    renders = render_side_by_side_comparisons(orig_obj, opt_obj)

    for lo in [o for o in list(bpy.context.scene.objects) if o.type == "LIGHT"]:
        bpy.data.objects.remove(lo, do_unlink=True)
    if bpy.context.scene.world and bpy.context.scene.world.name == "CompareWorld":
        bpy.data.worlds.remove(bpy.context.scene.world)

    bpy.ops.wm.save_as_mainfile(filepath=str(BLEND_OUT))

    metrics = {
        "normalized_dimensions_original": [round(float(x), 4) for x in orig_dims],
        "normalized_dimensions_optimized": [round(float(x), 4) for x in opt_dims],
        "original_mesh": orig_metrics,
        "after_seam_weld": welded_metrics,
        "weld_report": weld_report,
        "cleanup_report": clean_report,
        "optimized_mesh": opt_metrics,
        "decimate_ratio_used": round(ratio, 5),
        "renders": renders,
        "blend_file": str(BLEND_OUT),
        "blend_size_bytes": BLEND_OUT.stat().st_size,
    }
    METRICS_JSON.write_text(json.dumps(metrics, indent=2), encoding="utf-8")
    print(
        f"STAGE2_OK: orig_dims={metrics['normalized_dimensions_original']} opt_dims={metrics['normalized_dimensions_optimized']} "
        f"orig_tris={orig_metrics['triangles']} -> welded_islands={welded_metrics['island_count']} -> "
        f"opt_tris={opt_metrics['triangles']} non_manifold={opt_metrics['non_manifold_edges']}"
    )


if __name__ == "__main__":
    main()
