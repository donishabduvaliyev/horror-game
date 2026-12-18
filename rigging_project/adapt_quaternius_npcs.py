"""
Adapt downloaded CC0 Quaternius Human GLBs into authentic PS1/PS2 photo-projected low-poly
Horror NPCs (Silent Hill 2 / Max Payne / Fears to Fathom aesthetic) while preserving the
clean 31-bone HumanArmature skeleton, chair-seated animations, and teacher pacing clips.

Key upgrades:
  1. Strips cartoon protruding Eye spheres & floating Eyebrow strips in the head region.
  2. Projects tight 128x128 RGB555 Bayer-dithered photographic face textures (`face_*.png`)
     orthographically onto the low-poly face geometry (Mat_Face) aligned to actual eye sockets.
  3. Maps realistic 128x128 pixelated hair strands, front uniform blazer/shirt/tie, cloth weave,
     and limb skin textures onto dedicated material slots with Closest (NearestFilter) sampling.
  4. Renders textured close-up face & 3/4 QA previews for visual inspection.

Usage:
  /Applications/Blender.app/Contents/MacOS/Blender --background --python rigging_project/adapt_quaternius_npcs.py
"""
from pathlib import Path
import math
import bpy
import bmesh
import mathutils

REPO = Path("/Users/a1/Desktop/horror-game")
RAW_DIR = REPO / "assets" / "raw" / "npcs"
TEX_DIR = REPO / "public" / "assets" / "textures" / "npcs"
OUT_DIR = REPO / "public" / "assets" / "models"
RENDER_DIR = REPO / "rigging_project" / "renders" / "ps1_photo_npcs"


def clear_scene():
    bpy.ops.wm.read_factory_settings(use_empty=True)


def delete_helper_icospheres():
    for obj in list(bpy.data.objects):
        if obj.type == "MESH" and "icosphere" in obj.name.lower():
            bpy.data.objects.remove(obj, do_unlink=True)


def make_ps1_image_material(name: str, tex_path: Path, roughness: float = 0.90, base_tint=(1.0, 1.0, 1.0)) -> bpy.types.Material:
    mat = bpy.data.materials.new(name=name)
    mat.use_nodes = True
    nt = mat.node_tree
    nt.nodes.clear()
    out = nt.nodes.new("ShaderNodeOutputMaterial")
    bsdf = nt.nodes.new("ShaderNodeBsdfPrincipled")
    bsdf.inputs["Roughness"].default_value = roughness
    if "Specular IOR Level" in bsdf.inputs:
        bsdf.inputs["Specular IOR Level"].default_value = 0.15

    tex = nt.nodes.new("ShaderNodeTexImage")
    img = bpy.data.images.load(str(tex_path), check_existing=True)
    img.colorspace_settings.name = "sRGB"
    tex.image = img
    tex.interpolation = "Closest"
    tex.extension = "EXTEND" if "face_" in tex_path.name or "blazer_front" in tex_path.name else "REPEAT"

    if base_tint != (1.0, 1.0, 1.0):
        mix = nt.nodes.new("ShaderNodeMix")
        mix.data_type = "RGBA"
        mix.blend_type = "MULTIPLY"
        mix.inputs["Factor"].default_value = 1.0
        mix.inputs[7].default_value = (base_tint[0], base_tint[1], base_tint[2], 1.0)
        nt.links.new(tex.outputs["Color"], mix.inputs[6])
        nt.links.new(mix.outputs[2], bsdf.inputs["Base Color"])
    else:
        nt.links.new(tex.outputs["Color"], bsdf.inputs["Base Color"])

    nt.links.new(bsdf.outputs["BSDF"], out.inputs["Surface"])
    return mat


def make_solid_mat(name: str, color_rgb, roughness: float = 0.88) -> bpy.types.Material:
    mat = bpy.data.materials.new(name=name)
    mat.use_nodes = True
    nt = mat.node_tree
    bsdf = nt.nodes.get("Principled BSDF")
    bsdf.inputs["Base Color"].default_value = (*color_rgb, 1.0)
    bsdf.inputs["Roughness"].default_value = roughness
    if "Specular IOR Level" in bsdf.inputs:
        bsdf.inputs["Specular IOR Level"].default_value = 0.2
    return mat


def strip_cartoon_face_and_project_ps1_uvs(mesh_obj: bpy.types.Object, default_face_png: Path, is_teacher: bool):
    """
    Remove cartoon Eyes spheres & Eyebrows strips in the head region, split material slots cleanly
    into Mat_Face, Mat_Skin, Mat_Hair, Mat_BlazerFront, Mat_Cloth, Mat_Trousers, Mat_Shoes,
    and write clean Frontal/Cylindrical/Box UVs using PS1 128x128 photographic textures.
    """
    me = mesh_obj.data
    old_names = [m.name.lower() if m else "" for m in me.materials]

    # Measure head eye height before deleting eyes so facial portrait aligns right onto eye sockets
    eye_centers_y = []
    for p in me.polygons:
        mname = old_names[p.material_index] if p.material_index < len(old_names) else ""
        if "eye" in mname and "eyebrow" not in mname and p.center.y < -0.039:
            eye_centers_y.append(p.center.y)
    eye_avg_y = sum(eye_centers_y) / len(eye_centers_y) if eye_centers_y else -0.0446

    bm = bmesh.new()
    bm.from_mesh(me)
    uv_layer = bm.loops.layers.uv.verify()

    # Delete only detached cartoon Eye spheres, floating Eyebrow strips, and detached teacher mustache arch
    to_delete = []
    for f in bm.faces:
        mname = old_names[f.material_index] if f.material_index < len(old_names) else ""
        c = f.calc_center_median()
        is_cartoon_eye = c.y < -0.038 and ("eyebrow" in mname or "eye" in mname)
        is_floating_brow = (
            "hair" in mname
            and c.z < -0.0018
            and (-0.0456 < c.y < -0.0436)
        )
        if is_cartoon_eye or is_floating_brow:
            to_delete.append(f)
    if to_delete:
        bmesh.ops.delete(bm, geom=to_delete, context="FACES")

    bm.faces.ensure_lookup_table()

    # Build clean PS1 material palette (order indices 0..6)
    mat_face = make_ps1_image_material("Mat_Face", default_face_png, roughness=0.92)
    mat_skin = make_ps1_image_material("Mat_Skin", TEX_DIR / "skin_limbs.png", roughness=0.92)
    mat_hair = make_ps1_image_material("Mat_Hair", TEX_DIR / "hair_strands.png", roughness=0.95)
    mat_blazer_front = make_ps1_image_material("Mat_BlazerFront", TEX_DIR / "blazer_front.png", roughness=0.94)
    mat_cloth = make_ps1_image_material("Mat_Cloth", TEX_DIR / "cloth_weave.png", roughness=0.95)
    mat_trousers = make_ps1_image_material("Mat_Trousers", TEX_DIR / "cloth_weave.png", roughness=0.95, base_tint=(0.78, 0.78, 0.80))
    mat_shoes = make_solid_mat("Mat_Shoes", (0.045, 0.042, 0.042), roughness=0.75)

    me.materials.clear()
    for m in (mat_face, mat_skin, mat_hair, mat_blazer_front, mat_cloth, mat_trousers, mat_shoes):
        me.materials.append(m)

    # Piecewise eye-anchored vertical & centered horizontal UV mapping per model proportions
    is_woman_model = abs(eye_avg_y - (-0.04300)) < 0.0005
    chin_y = -0.0401 if is_woman_model else -0.0418
    hairline_y = -0.0454 if is_woman_model else -0.0468
    x_half = 0.00222

    def project_face_uv(v):
        u = 0.5 + (v.x / x_half) * 0.42
        # Anchor eyes at V = 0.62, hairline at V = 0.94, chin at V = 0.05
        if v.y <= eye_avg_y:
            t = (eye_avg_y - v.y) / max(1e-5, eye_avg_y - hairline_y)
            vv = 0.62 + t * 0.32
        else:
            t = (v.y - eye_avg_y) / max(1e-5, chin_y - eye_avg_y)
            vv = 0.62 - t * 0.57
        return (max(0.02, min(0.98, u)), max(0.02, min(0.98, vv)))

    # Re-assign face material indices and compute crisp UV projections
    for f in bm.faces:
        mname = old_names[f.material_index] if f.material_index < len(old_names) else ""
        c = f.calc_center_median()
        is_teacher_beard = is_teacher and "hair" in mname and c.z < -0.0003 and -0.0434 <= c.y <= -0.0398
        is_chin_tip = (c.y < -0.0419) or (c.y < (chin_y + 0.0002) and c.z < -0.0011)

        if (mname == "skin" and is_chin_tip and abs(c.x) < 0.0044 and c.z <= 0.0008) or is_teacher_beard:
            f.material_index = 0  # Mat_Face (face skin + front chin only; neck stays Mat_Skin!)
            for loop in f.loops:
                loop[uv_layer].uv = project_face_uv(loop.vert.co)
        elif "hair" in mname:
            f.material_index = 2  # Mat_Hair
            for loop in f.loops:
                v = loop.vert.co
                u = 0.5 + (v.x / 0.0065) * 0.5
                vv = 0.5 + ((-v.y - 0.043) / 0.007)
                loop[uv_layer].uv = (u % 1.0, vv % 1.0)
        elif mname == "skin":
            f.material_index = 1  # Mat_Skin (neck, nape, arms, hands)
            for loop in f.loops:
                v = loop.vert.co
                loop[uv_layer].uv = ((v.x * 60.0 + 0.5) % 1.0, (-v.y * 60.0 + 0.5) % 1.0)
        elif mname in ("pants", "trousers"):
            f.material_index = 5  # Mat_Trousers
            for loop in f.loops:
                v = loop.vert.co
                loop[uv_layer].uv = ((v.x * 160.0 + v.z * 80.0) % 1.0, (-v.y * 130.0) % 1.0)
        elif mname in ("shoes", "socks", "eyes"):
            f.material_index = 6  # Mat_Shoes
            for loop in f.loops:
                loop[uv_layer].uv = (0.5, 0.5)
        elif (
            mname in ("shirt", "details", "tietexture", "jacket", "lightjacket")
            and -0.0394 <= c.y <= -0.0252
            and abs(c.x) <= 0.0033
            and c.z < -0.0005
        ):
            f.material_index = 3  # Mat_BlazerFront (centered collar, tie, lapels)
            y_top = -0.0396
            y_bot = -0.0252
            for loop in f.loops:
                v = loop.vert.co
                u = 0.5 + (v.x / 0.0044) * 0.44
                vv = (v.y - y_bot) / (y_top - y_bot)
                loop[uv_layer].uv = (max(0.02, min(0.98, u)), max(0.02, min(0.98, vv)))
        else:
            f.material_index = 4  # Mat_Cloth (sleeves, back torso blazer)
            for loop in f.loops:
                v = loop.vert.co
                loop[uv_layer].uv = (((v.x + v.z) * 180.0) % 1.0, (-v.y * 180.0) % 1.0)

    # Smooth normals on skin/cloth reduce harsh polygonal lighting mirror bands while keeping crisp pixel texels
    for f in bm.faces:
        f.smooth = True

    bm.to_mesh(me)
    bm.free()
    me.update()


def get_mesh_world_bounds(arm):
    dg = bpy.context.evaluated_depsgraph_get()
    mn = [1e9, 1e9, 1e9]
    mx = [-1e9, -1e9, -1e9]
    for obj in bpy.context.scene.objects:
        if obj.type == "MESH":
            ev = obj.evaluated_get(dg)
            me = ev.to_mesh()
            mat = ev.matrix_world
            for v in me.vertices:
                p = mat @ v.co
                for i in range(3):
                    mn[i] = min(mn[i], p[i])
                    mx[i] = max(mx[i], p[i])
            ev.to_mesh_clear()
    return mn, mx


def normalize_standing_height(arm, idle_action, target_height):
    arm.animation_data_create()
    arm.animation_data.action = idle_action
    bpy.context.scene.frame_set(int(idle_action.frame_range[0]) + 5)
    bpy.context.view_layer.update()
    mn, mx = get_mesh_world_bounds(arm)
    raw_h = mx[2] - mn[2]
    factor = target_height / max(0.01, raw_h)
    arm.scale = (arm.scale[0] * factor, arm.scale[1] * factor, arm.scale[2] * factor)
    bpy.context.view_layer.update()
    mn2, _ = get_mesh_world_bounds(arm)
    arm.location.z -= mn2[2]
    bpy.context.view_layer.update()
    return factor


def add_pose_delta(pb, base_quat, rotations):
    pb.rotation_quaternion = base_quat.copy()
    bpy.context.view_layer.update()
    q_accum = mathutils.Matrix.Identity(3)
    for axis, ang in rotations:
        if abs(ang) > 1e-6:
            q_accum = mathutils.Quaternion(axis, ang).to_matrix() @ q_accum
    p_rot = pb.matrix.to_3x3()
    delta_local = (p_rot.inverted() @ q_accum @ p_rot).to_quaternion()
    pb.rotation_quaternion = (base_quat @ delta_local).normalized()


def snapshot_current_pose(arm):
    return {
        pb.name: (pb.location.copy(), pb.rotation_quaternion.copy(), pb.scale.copy())
        for pb in arm.pose.bones
    }


def capture_pose_dict(arm, action, frame):
    arm.animation_data.action = action
    bpy.context.scene.frame_set(frame)
    bpy.context.view_layer.update()
    return snapshot_current_pose(arm)


def apply_pose_dict(arm, pose):
    for bname, (loc, rot, scl) in pose.items():
        pb = arm.pose.bones.get(bname)
        if pb:
            pb.location = loc.copy()
            pb.rotation_quaternion = rot.copy()
            pb.scale = scl.copy()
    bpy.context.view_layer.update()


def keyframe_all_bones(arm, frame):
    for pb in arm.pose.bones:
        pb.keyframe_insert(data_path="location", frame=frame)
        pb.keyframe_insert(data_path="rotation_quaternion", frame=frame)
        pb.keyframe_insert(data_path="scale", frame=frame)


def strip_other_actions(keep_names):
    for act in list(bpy.data.actions):
        if act.name not in keep_names:
            bpy.data.actions.remove(act, do_unlink=True)


def set_bezier_smooth(action):
    for fcurve in getattr(action, "fcurves", []):
        for kp in fcurve.keyframe_points:
            kp.interpolation = "BEZIER"
            kp.handle_left_type = "AUTO_CLAMPED"
            kp.handle_right_type = "AUTO_CLAMPED"


def export_glb(filepath: Path):
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    bpy.ops.export_scene.gltf(
        filepath=str(filepath),
        export_format="GLB",
        export_animations=True,
        export_frame_range=True,
        export_force_sampling=True,
        export_nla_strips=False,
        export_optimize_animation_size=True,
        export_skins=True,
        export_texcoords=True,
        export_normals=True,
        export_materials="EXPORT",
        export_image_format="AUTO",
        export_apply=False,
    )


def render_textured_closeup(arm, action, out_png: Path, cam_loc, target_loc):
    RENDER_DIR.mkdir(parents=True, exist_ok=True)
    scene = bpy.context.scene
    arm.animation_data.action = action
    f0 = int(action.frame_range[0])
    f1 = int(action.frame_range[1])
    scene.frame_set((f0 + f1) // 2)
    bpy.context.view_layer.update()

    # Workbench TEXTURE mode displays Closest pixelated PS1 textures crisply with studio shading
    scene.render.engine = "BLENDER_WORKBENCH"
    scene.display.shading.light = "STUDIO"
    scene.display.shading.color_type = "TEXTURE"
    scene.render.resolution_x = 800
    scene.render.resolution_y = 800
    scene.render.filepath = str(out_png)

    cam_data = bpy.data.cameras.new("QACam")
    cam_data.lens = 55.0
    cam_obj = bpy.data.objects.new("QACam", cam_data)
    scene.collection.objects.link(cam_obj)
    scene.camera = cam_obj

    cam_obj.location = mathutils.Vector(cam_loc)
    direction = (mathutils.Vector(target_loc) - cam_obj.location).normalized()
    cam_obj.rotation_euler = direction.to_track_quat("-Z", "Y").to_euler()
    bpy.ops.render.render(write_still=True)

    bpy.data.objects.remove(cam_obj, do_unlink=True)


def build_student_glb(raw_path: Path, out_path: Path, target_height: float, sit_action_name: str, default_face_png: Path, preview_png: Path):
    clear_scene()
    bpy.ops.import_scene.gltf(filepath=str(raw_path))
    delete_helper_icospheres()
    arm = next(o for o in bpy.context.scene.objects if o.type == "ARMATURE")
    mesh_obj = next(o for o in bpy.context.scene.objects if o.type == "MESH")
    strip_cartoon_face_and_project_ps1_uvs(mesh_obj, default_face_png, is_teacher=False)

    idle_act = next(a for a in bpy.data.actions if a.name.endswith("_Idle"))
    sit_act = bpy.data.actions[sit_action_name]
    normalize_standing_height(arm, idle_act, target_height)

    sit_pose = capture_pose_dict(arm, sit_act, 50)
    apply_pose_dict(arm, sit_pose)

    hips_world = arm.matrix_world @ arm.pose.bones["Hips"].head
    desired_hips_y = -0.065
    desired_hips_z = 0.445
    inv_arm = arm.matrix_world.inverted().to_3x3()
    world_shift = mathutils.Vector((0.0, desired_hips_y - hips_world.y, desired_hips_z - hips_world.z))
    for mover in ("Body", "Foot.L", "Foot.R"):
        pb = arm.pose.bones.get(mover)
        if pb:
            bone_rot_inv = pb.bone.matrix_local.to_3x3().inverted()
            local_delta = bone_rot_inv @ (inv_arm @ world_shift)
            loc, rot, scl = sit_pose[mover]
            sit_pose[mover] = (loc + local_delta, rot, scl)
    apply_pose_dict(arm, sit_pose)

    for foot_name in ("Foot.L", "Foot.R"):
        pb = arm.pose.bones.get(foot_name)
        if pb:
            fw = arm.matrix_world @ pb.head
            if fw.z < 0.04:
                fix = mathutils.Vector((0.0, 0.0, 0.04 - fw.z))
                bone_rot_inv = pb.bone.matrix_local.to_3x3().inverted()
                local_fix = bone_rot_inv @ (inv_arm @ fix)
                loc, rot, scl = sit_pose[foot_name]
                sit_pose[foot_name] = (loc + local_fix, rot, scl)
    apply_pose_dict(arm, sit_pose)

    desk_pose = {k: (v[0].copy(), v[1].copy(), v[2].copy()) for k, v in sit_pose.items()}
    apply_pose_dict(arm, desk_pose)
    add_pose_delta(arm.pose.bones["Torso"], desk_pose["Torso"][1], [((1, 0, 0), 0.07)])
    add_pose_delta(arm.pose.bones["UpperArm.R"], desk_pose["UpperArm.R"][1], [((1, 0, 0), -0.34), ((0, 1, 0), -0.18)])
    add_pose_delta(arm.pose.bones["LowerArm.R"], desk_pose["LowerArm.R"][1], [((1, 0, 0), -0.82), ((0, 0, 1), 0.34)])
    add_pose_delta(arm.pose.bones["UpperArm.L"], desk_pose["UpperArm.L"][1], [((1, 0, 0), -0.30), ((0, 1, 0), 0.18)])
    add_pose_delta(arm.pose.bones["LowerArm.L"], desk_pose["LowerArm.L"][1], [((1, 0, 0), -0.78), ((0, 0, 1), -0.30)])
    add_pose_delta(arm.pose.bones["Head"], desk_pose["Head"][1], [((1, 0, 0), 0.24)])
    bpy.context.view_layer.update()
    base_ready = snapshot_current_pose(arm)

    def make_loop_clip(name, total_frames, frame_fn):
        act = bpy.data.actions.new(name)
        arm.animation_data.action = act
        for f in list(range(0, total_frames, 4)) + [total_frames]:
            phase = (f / total_frames) * math.tau
            apply_pose_dict(arm, base_ready)
            frame_fn(phase)
            keyframe_all_bones(arm, f)
        set_bezier_smooth(act)
        return act

    def anim_write(hand):
        def fn(phase):
            s = math.sin(phase)
            c = math.cos(phase * 2.0)
            add_pose_delta(arm.pose.bones["Torso"], base_ready["Torso"][1], [((1, 0, 0), 0.018 * s)])
            add_pose_delta(arm.pose.bones["Head"], base_ready["Head"][1], [((1, 0, 0), 0.025 * s), ((0, 0, 1), 0.05 * c)])
            if hand == "right":
                add_pose_delta(arm.pose.bones["LowerArm.R"], base_ready["LowerArm.R"][1], [((0, 0, 1), 0.14 * s), ((1, 0, 0), 0.06 * c)])
                add_pose_delta(arm.pose.bones["Palm.R"], base_ready["Palm.R"][1], [((0, 0, 1), 0.18 * math.sin(phase * 3.0))])
            else:
                add_pose_delta(arm.pose.bones["LowerArm.L"], base_ready["LowerArm.L"][1], [((0, 0, 1), 0.15 * s), ((1, 0, 0), 0.06 * c)])
                add_pose_delta(arm.pose.bones["Palm.L"], base_ready["Palm.L"][1], [((0, 0, 1), -0.18 * math.sin(phase * 3.0))])
                add_pose_delta(arm.pose.bones["LowerArm.R"], base_ready["LowerArm.R"][1], [((1, 0, 0), 0.12)])
        return fn

    def anim_page_turn(phase):
        lift = max(0.0, math.sin(phase))
        sweep = math.sin(phase * 2.0) if phase < math.pi else 0.0
        add_pose_delta(arm.pose.bones["UpperArm.R"], base_ready["UpperArm.R"][1], [((1, 0, 0), -0.14 * lift), ((0, 0, 1), -0.16 * sweep)])
        add_pose_delta(arm.pose.bones["LowerArm.R"], base_ready["LowerArm.R"][1], [((1, 0, 0), -0.22 * lift), ((0, 0, 1), 0.22 * sweep)])
        add_pose_delta(arm.pose.bones["Head"], base_ready["Head"][1], [((1, 0, 0), -0.05 * lift), ((0, 0, 1), -0.06 * lift)])

    def anim_look_around(phase):
        yaw = math.sin(phase) * 0.42
        tilt = math.sin(phase * 2.0) * 0.05
        add_pose_delta(arm.pose.bones["Neck"], base_ready["Neck"][1], [((0, 0, 1), yaw * 0.4)])
        add_pose_delta(arm.pose.bones["Head"], base_ready["Head"][1], [((1, 0, 0), -0.22), ((0, 0, 1), yaw * 0.6), ((0, 1, 0), tilt)])
        add_pose_delta(arm.pose.bones["Torso"], base_ready["Torso"][1], [((0, 0, 1), yaw * 0.15)])

    def anim_fidget(phase):
        sh = math.sin(phase) * 0.055
        tap = abs(math.sin(phase * 4.0)) * 0.12
        add_pose_delta(arm.pose.bones["Torso"], base_ready["Torso"][1], [((0, 1, 0), sh), ((1, 0, 0), -0.04)])
        add_pose_delta(arm.pose.bones["Head"], base_ready["Head"][1], [((1, 0, 0), -0.08), ((0, 0, 1), math.sin(phase * 2.0) * 0.14)])
        add_pose_delta(arm.pose.bones["LowerArm.L"], base_ready["LowerArm.L"][1], [((1, 0, 0), tap)])

    def anim_look_at_player(phase):
        s = math.sin(phase)
        add_pose_delta(arm.pose.bones["Torso"], base_ready["Torso"][1], [((1, 0, 0), -0.08 + 0.015 * s)])
        add_pose_delta(arm.pose.bones["Neck"], base_ready["Neck"][1], [((1, 0, 0), -0.10)])
        add_pose_delta(arm.pose.bones["Head"], base_ready["Head"][1], [((1, 0, 0), -0.22 + 0.02 * s), ((0, 1, 0), 0.04 * s)])

    def anim_mimic_stare(phase):
        cock = 0.24 + 0.04 * math.sin(phase)
        add_pose_delta(arm.pose.bones["Torso"], base_ready["Torso"][1], [((1, 0, 0), -0.10)])
        add_pose_delta(arm.pose.bones["Head"], base_ready["Head"][1], [((1, 0, 0), -0.26), ((0, 1, 0), cock)])

    clips = [
        make_loop_clip("SeatedWrite", 48, anim_write("right")),
        make_loop_clip("SeatedWriteLeft", 48, anim_write("left")),
        make_loop_clip("SeatedPageTurn", 54, anim_page_turn),
        make_loop_clip("SeatedLookAround", 72, anim_look_around),
        make_loop_clip("SeatedFidget", 48, anim_fidget),
        make_loop_clip("SeatedLookAtPlayer", 60, anim_look_at_player),
        make_loop_clip("SeatedMimicStare", 90, anim_mimic_stare),
    ]
    strip_other_actions({c.name for c in clips})
    render_textured_closeup(arm, clips[5], preview_png, (0.32, -0.82, 1.24), (0.0, 0.0, 1.06))
    arm.animation_data.action = clips[0]
    export_glb(out_path)
    print(f"Exported PS1 student -> {out_path} ({out_path.stat().st_size:,} bytes)")


def build_teacher_glb(raw_path: Path, out_path: Path, target_height: float, default_face_png: Path, preview_png: Path):
    clear_scene()
    bpy.ops.import_scene.gltf(filepath=str(raw_path))
    delete_helper_icospheres()
    arm = next(o for o in bpy.context.scene.objects if o.type == "ARMATURE")
    mesh_obj = next(o for o in bpy.context.scene.objects if o.type == "MESH")
    strip_cartoon_face_and_project_ps1_uvs(mesh_obj, default_face_png, is_teacher=True)

    idle_act = bpy.data.actions["HumanArmature|Man_Idle"]
    walk_act = bpy.data.actions["HumanArmature|Man_Walk"]
    normalize_standing_height(arm, idle_act, target_height)

    idle_act.name = "TeacherIdle"
    walk_act.name = "TeacherWalk"
    base_idle = capture_pose_dict(arm, idle_act, 10)

    def make_teacher_clip(name, total_frames, frame_fn):
        act = bpy.data.actions.new(name)
        arm.animation_data.action = act
        for f in list(range(0, total_frames, 4)) + [total_frames]:
            phase = (f / total_frames) * math.tau
            apply_pose_dict(arm, base_idle)
            frame_fn(phase)
            keyframe_all_bones(arm, f)
        set_bezier_smooth(act)
        return act

    def anim_chalk(phase):
        sweep = math.sin(phase)
        bob = math.sin(phase * 2.0) * 0.06
        add_pose_delta(arm.pose.bones["UpperArm.R"], base_idle["UpperArm.R"][1], [((1, 0, 0), -1.35 + bob), ((0, 0, 1), -0.25 + 0.26 * sweep)])
        add_pose_delta(arm.pose.bones["LowerArm.R"], base_idle["LowerArm.R"][1], [((1, 0, 0), -0.55 + bob), ((0, 0, 1), 0.18 * sweep)])
        add_pose_delta(arm.pose.bones["Head"], base_idle["Head"][1], [((1, 0, 0), -0.10), ((0, 0, 1), 0.10 * sweep)])

    def anim_look(phase):
        s = math.sin(phase)
        add_pose_delta(arm.pose.bones["Torso"], base_idle["Torso"][1], [((1, 0, 0), 0.02 * s)])
        add_pose_delta(arm.pose.bones["Head"], base_idle["Head"][1], [((1, 0, 0), -0.04), ((0, 1, 0), 0.03 * s)])

    chalk_act = make_teacher_clip("TeacherChalkWrite", 60, anim_chalk)
    look_act = make_teacher_clip("TeacherLookAtPlayer", 60, anim_look)
    strip_other_actions({"TeacherIdle", "TeacherWalk", chalk_act.name, look_act.name})

    render_textured_closeup(arm, idle_act, preview_png, (0.34, -0.92, 1.56), (0.0, 0.0, 1.44))
    arm.animation_data.action = idle_act
    export_glb(out_path)
    print(f"Exported PS1 teacher -> {out_path} ({out_path.stat().st_size:,} bytes)")


def main():
    build_student_glb(
        RAW_DIR / "quaternius_man.glb",
        OUT_DIR / "npc_student.glb",
        1.66,
        "HumanArmature|Man_Sitting",
        TEX_DIR / "face_oliver.png",
        RENDER_DIR / "male_closeup.png",
    )
    build_student_glb(
        RAW_DIR / "quaternius_woman_casual.glb",
        OUT_DIR / "npc_student_female.glb",
        1.60,
        "HumanArmature|Female_Sitting",
        TEX_DIR / "face_maya.png",
        RENDER_DIR / "female_closeup.png",
    )
    build_teacher_glb(
        RAW_DIR / "quaternius_suit.glb",
        OUT_DIR / "npc_teacher.glb",
        1.78,
        TEX_DIR / "face_vance.png",
        RENDER_DIR / "teacher_closeup.png",
    )


if __name__ == "__main__":
    main()
