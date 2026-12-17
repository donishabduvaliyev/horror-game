"""Stage 5: Save final .blend, export clean rigged .glb, verify via re-import, and render delivery previews."""
import json
from pathlib import Path

import bpy
from mathutils import Vector

PROJECT_DIR = Path(__file__).resolve().parent
RAW_GLB = PROJECT_DIR.parent / "assets" / "custom" / "the_substitute_raw.glb"
STAGE3_BLEND = PROJECT_DIR / "substitute_stage3_rigged.blend"
DELIVERY_DIR = PROJECT_DIR / "delivery"
PREVIEW_DIR = DELIVERY_DIR / "previews"
DELIVER_BLEND = DELIVERY_DIR / "the_substitute_rigged.blend"
DELIVER_GLB = DELIVERY_DIR / "the_substitute_rigged.glb"
DELIVER_METRICS = DELIVERY_DIR / "delivery_metrics.json"


def select_only(objs) -> None:
    bpy.ops.object.select_all(action="DESELECT")
    for o in objs:
        o.select_set(True)
    if objs:
        bpy.context.view_layer.objects.active = objs[0]


def world_bounds_meshes(mesh_objs):
    mins = Vector((1e9, 1e9, 1e9))
    maxs = Vector((-1e9, -1e9, -1e9))
    for obj in mesh_objs:
        for c in obj.bound_box:
            wc = obj.matrix_world @ Vector(c)
            mins.x = min(mins.x, wc.x)
            mins.y = min(mins.y, wc.y)
            mins.z = min(mins.z, wc.z)
            maxs.x = max(maxs.x, wc.x)
            maxs.y = max(maxs.y, wc.y)
            maxs.z = max(maxs.z, wc.z)
    return mins, maxs


def render_delivery_previews(mesh_objs) -> list[str]:
    PREVIEW_DIR.mkdir(parents=True, exist_ok=True)
    scene = bpy.context.scene
    engines = ["BLENDER_EEVEE_NEXT", "BLENDER_EEVEE", "CYCLES"]
    available = {e.identifier for e in bpy.types.RenderSettings.bl_rna.properties["engine"].enum_items}
    scene.render.engine = next((c for c in engines if c in available), "CYCLES")
    scene.render.resolution_x = 1200
    scene.render.resolution_y = 1400
    scene.render.image_settings.file_format = "PNG"

    world = bpy.data.worlds.new("DeliveryWorld")
    scene.world = world
    bg = world.node_tree.nodes.get("Background") if world.node_tree else None
    if bg:
        bg.inputs[0].default_value = (0.075, 0.08, 0.09, 1.0)
        bg.inputs[1].default_value = 0.78

    mins, maxs = world_bounds_meshes(mesh_objs)
    center = Vector(((mins.x + maxs.x) * 0.5, (mins.y + maxs.y) * 0.5, (mins.z + maxs.z) * 0.51))
    h = max(0.5, maxs.z - mins.z)

    def add_area(name, loc, energy, color, size):
        ld = bpy.data.lights.new(name, "AREA")
        ld.energy = energy
        ld.color = color
        ld.size = size
        lo = bpy.data.objects.new(name, ld)
        lo.location = Vector(loc)
        lo.rotation_euler = (center - lo.location).normalized().to_track_quat("-Z", "Y").to_euler()
        scene.collection.objects.link(lo)

    add_area("Key", (1.6, -3.6, 2.7), 220.0, (1.0, 0.96, 0.92), 2.5)
    add_area("Fill", (-2.0, -3.1, 1.9), 115.0, (0.78, 0.86, 1.0), 3.0)
    add_area("Rim", (0.0, 3.6, 2.8), 190.0, (0.90, 0.95, 1.0), 2.8)

    cam_d = bpy.data.cameras.new("DeliverCam")
    cam_d.clip_start = 0.01
    cam = bpy.data.objects.new("DeliverCam", cam_d)
    scene.collection.objects.link(cam)
    scene.camera = cam

    dist = h * 1.62
    views = [
        ("01_front.png", center + Vector((0.0, -1.0, 0.0)) * dist, 50.0),
        ("02_side.png", center + Vector((-1.0, 0.0, 0.0)) * dist, 50.0),
        ("03_three_quarter.png", center + Vector((0.62, -0.78, 0.0)).normalized() * dist, 50.0),
    ]
    out_paths = []
    for fname, pos, lens in views:
        cam.location = pos
        cam.data.lens = lens
        cam.rotation_euler = (center - pos).normalized().to_track_quat("-Z", "Y").to_euler()
        out = PREVIEW_DIR / fname
        scene.render.filepath = str(out)
        bpy.ops.render.render(write_still=True)
        out_paths.append(str(out))
    return out_paths


def main() -> None:
    DELIVERY_DIR.mkdir(parents=True, exist_ok=True)
    bpy.ops.wm.open_mainfile(filepath=str(STAGE3_BLEND))

    arm = bpy.data.objects["SubstituteRig"]
    deform = bpy.data.objects["Substitute_Deform"]
    orig_ref = bpy.data.objects.get("Substitute_Original_Ref")

    # Ensure clean Rest Pose and zero leftover pose transforms
    for pb in arm.pose.bones:
        pb.rotation_mode = "XYZ"
        pb.rotation_euler = (0.0, 0.0, 0.0)
        pb.location = (0.0, 0.0, 0.0)
        pb.scale = (1.0, 1.0, 1.0)
    if orig_ref:
        orig_ref.hide_render = True
        orig_ref.hide_set(True)

    for img in bpy.data.images:
        if img.size[0] > 0 and not img.packed_file:
            try:
                img.pack()
            except Exception:
                pass

    # Save delivered Blender project (.blend)
    bpy.ops.wm.save_as_mainfile(filepath=str(DELIVER_BLEND))

    # Export ONLY rigged SubstituteRig + Substitute_Deform cleanly to GLB
    select_only([arm, deform])
    bpy.ops.export_scene.gltf(
        filepath=str(DELIVER_GLB),
        export_format="GLB",
        use_selection=True,
        export_skins=True,
        export_all_influences=False,
        export_animations=False,
        export_apply=False,
        export_yup=True,
        export_materials="EXPORT",
    )

    # Re-import delivered GLB in a completely empty Blender scene to verify intact skinning, bones & visuals
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=str(DELIVER_GLB))
    bpy.context.view_layer.update()

    re_arms = [o for o in bpy.context.scene.objects if o.type == "ARMATURE"]
    if len(re_arms) != 1:
        raise RuntimeError(f"Expected 1 armature in delivered GLB, got {len(re_arms)}")
    re_arm = re_arms[0]
    bone_shape_objs = {pb.custom_shape for pb in re_arm.pose.bones if pb.custom_shape is not None}
    re_meshes = [
        o for o in bpy.context.scene.objects
        if o.type == "MESH" and o not in bone_shape_objs
    ]
    if len(re_meshes) != 1:
        raise RuntimeError(
            f"Expected 1 character mesh in delivered GLB, got {len(re_meshes)}: {[o.name for o in re_meshes]}"
        )

    re_mesh = re_meshes[0]
    re_tris = sum(max(1, len(p.vertices) - 2) for p in re_mesh.data.polygons)
    re_verts = len(re_mesh.data.vertices)
    re_unweighted = sum(1 for v in re_mesh.data.vertices if sum(g.weight for g in v.groups) < 1e-4)
    re_mins, re_maxs = world_bounds_meshes(re_meshes)
    re_dims = [round(float(x), 4) for x in (re_maxs - re_mins)]

    previews = render_delivery_previews(re_meshes)

    def format_tree(bone, depth=0):
        lines = [f"{'  ' * depth}- `{bone.name}`"]
        for ch in bone.children:
            lines.extend(format_tree(ch, depth + 1))
        return lines

    roots = [b for b in re_arm.data.bones if b.parent is None]
    tree_lines = []
    for r in roots:
        tree_lines.extend(format_tree(r))

    info = {
        "raw_glb_bytes": RAW_GLB.stat().st_size,
        "delivered_blend_path": str(DELIVER_BLEND),
        "delivered_blend_bytes": DELIVER_BLEND.stat().st_size,
        "delivered_glb_path": str(DELIVER_GLB),
        "delivered_glb_bytes": DELIVER_GLB.stat().st_size,
        "reimported_bone_count": len(re_arm.data.bones),
        "reimported_vertex_groups": len(re_mesh.vertex_groups),
        "reimported_vertices": re_verts,
        "reimported_triangles": re_tris,
        "reimported_unweighted_vertices": re_unweighted,
        "reimported_dimensions_m": re_dims,
        "bone_hierarchy_markdown": "\n".join(tree_lines),
        "previews": previews,
    }
    DELIVER_METRICS.write_text(json.dumps(info, indent=2), encoding="utf-8")
    print(
        f"STAGE5_OK: blend={DELIVER_BLEND.stat().st_size} glb={DELIVER_GLB.stat().st_size} "
        f"bones={len(re_arm.data.bones)} tris={re_tris} unweighted={re_unweighted} dims={re_dims}"
    )


if __name__ == "__main__":
    main()
