"""
Adapt downloaded CC0 Quaternius Human GLBs into crisp, classroom-fitted NPC GLBs
for THE LAST ATTENDANCE (`npc_student.glb`, `npc_student_female.glb`, `npc_teacher.glb`),
preserving original artist-crafted geometry, materials, and 31-bone HumanArmature skinning
while normalizing heights, floor/chair seating alignment, and classroom animations.

Usage:
  /Applications/Blender.app/Contents/MacOS/Blender --background --python rigging_project/adapt_quaternius_npcs.py
"""
from pathlib import Path
import math
import bpy
import mathutils

REPO = Path("/Users/a1/Desktop/horror-game")
RAW_DIR = REPO / "assets" / "raw" / "npcs"
OUT_DIR = REPO / "public" / "assets" / "models"
RENDER_DIR = REPO / "rigging_project" / "renders" / "quaternius_npcs"

FPS = 30


def clear_scene():
    bpy.ops.wm.read_factory_settings(use_empty=True)


def delete_helper_icospheres():
    for obj in list(bpy.data.objects):
        if obj.type == "MESH" and "icosphere" in obj.name.lower():
            bpy.data.objects.remove(obj, do_unlink=True)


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
    # Ground feet cleanly to Z = 0
    arm.location.z -= mn2[2]
    bpy.context.view_layer.update()
    return factor


def rotate_bone_arm_space(arm, bone_name, base_quat, axis_vec, angle_rad):
    """Apply an armature-space rotation cleanly on top of any pose bone's existing quaternion."""
    pb = arm.pose.bones.get(bone_name)
    if not pb:
        return
    # Evaluate bone orientation in base pose without previous frame's delta if needed
    pb.rotation_quaternion = base_quat.copy()
    bpy.context.view_layer.update()
    p_rot = pb.matrix.to_3x3()
    q_world = mathutils.Quaternion(axis_vec, angle_rad).to_matrix()
    delta_local = (p_rot.inverted() @ q_world @ p_rot).to_quaternion()
    pb.rotation_quaternion = (base_quat @ delta_local).normalized()


def add_pose_delta(pb, base_quat, arm, bone_name, rotations):
    """Apply sequential armature-space rotations [(axis, angle_rad), ...] cleanly."""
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
    pose = {}
    for pb in arm.pose.bones:
        pose[pb.name] = (
            pb.location.copy(),
            pb.rotation_quaternion.copy(),
            pb.scale.copy(),
        )
    return pose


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


def keyframe_all_bones(arm, action, frame):
    for pb in arm.pose.bones:
        pb.keyframe_insert(data_path="location", frame=frame)
        pb.keyframe_insert(data_path="rotation_quaternion", frame=frame)
        pb.keyframe_insert(data_path="scale", frame=frame)


def strip_other_actions(keep_names):
    for act in list(bpy.data.actions):
        if act.name not in keep_names:
            bpy.data.actions.remove(act, do_unlink=True)


def set_linear_or_bezier(action):
    for fcurve in getattr(action, "fcurves", []):
        for kp in fcurve.keyframe_points:
            kp.interpolation = "BEZIER"
            kp.handle_left_type = "AUTO_CLAMPED"
            kp.handle_right_type = "AUTO_CLAMPED"


def export_glb(filepath):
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
        export_apply=False,
    )


def render_qa_preview(arm, idle_or_seated_act, out_png, add_classroom_furniture=False):
    RENDER_DIR.mkdir(parents=True, exist_ok=True)
    scene = bpy.context.scene
    arm.animation_data.action = idle_or_seated_act
    f0 = int(idle_or_seated_act.frame_range[0])
    f1 = int(idle_or_seated_act.frame_range[1])
    scene.frame_set((f0 + f1) // 2)
    bpy.context.view_layer.update()

    temp_objs = []
    if add_classroom_furniture:
        for model_name, loc in [
            ("classroom_chair.glb", (0.0, 0.0, 0.0)),
            ("student_desk.glb", (0.0, -0.42, 0.0)),
        ]:
            before = set(bpy.data.objects)
            bpy.ops.import_scene.gltf(filepath=str(OUT_DIR / model_name))
            for obj in set(bpy.data.objects) - before:
                if obj.parent is None:
                    obj.location = loc
                    obj.rotation_euler = (0.0, 0.0, math.pi)
                temp_objs.append(obj)

    scene.render.engine = "BLENDER_WORKBENCH"
    scene.display.shading.light = "STUDIO"
    scene.display.shading.color_type = "MATERIAL"
    scene.render.resolution_x = 960
    scene.render.resolution_y = 720
    scene.render.filepath = str(out_png)

    cam_data = bpy.data.cameras.new("QACam")
    cam_obj = bpy.data.objects.new("QACam", cam_data)
    scene.collection.objects.link(cam_obj)
    scene.camera = cam_obj
    temp_objs.append(cam_obj)

    # 3/4 view looking from front-left slightly elevated
    target = mathutils.Vector((0.0, -0.10, 0.85 if add_classroom_furniture else 1.02))
    cam_obj.location = mathutils.Vector((1.55, -2.05, 1.42))
    direction = (target - cam_obj.location).normalized()
    cam_obj.rotation_euler = direction.to_track_quat("-Z", "Y").to_euler()

    bpy.ops.render.render(write_still=True)

    for obj in temp_objs:
        if obj.name in bpy.data.objects:
            bpy.data.objects.remove(obj, do_unlink=True)


def build_student_glb(raw_path, out_path, target_height, sit_action_name, preview_png):
    clear_scene()
    bpy.ops.import_scene.gltf(filepath=str(raw_path))
    delete_helper_icospheres()
    arm = next(o for o in bpy.context.scene.objects if o.type == "ARMATURE")
    idle_act = next(a for a in bpy.data.actions if a.name.endswith("_Idle"))
    sit_act = bpy.data.actions[sit_action_name]

    normalize_standing_height(arm, idle_act, target_height)

    # Capture deep seated pose from frame 50 of Quaternius Sitting animation
    sit_pose = capture_pose_dict(arm, sit_act, 50)
    apply_pose_dict(arm, sit_pose)

    # Inspect seated pelvis/hips world position relative to chair seat (0, 0, 0.43)
    hips_world = arm.matrix_world @ arm.pose.bones["Hips"].head
    # Shift Hips/Body & Foot IK targets in armature space so pelvis sits centered above (0, 0.04, 0.44)
    # Remember arm.scale converts armature space -> world space!
    sx = arm.scale.x
    desired_hips_y = -0.065
    desired_hips_z = 0.445
    dy_world = desired_hips_y - hips_world.y
    dz_world = desired_hips_z - hips_world.z
    dy_local = dy_world / sx
    dz_local = dz_world / sx

    for mover in ("Body", "Foot.L", "Foot.R", "PoleTarget.L", "PoleTarget.R"):
        if mover in sit_pose:
            loc, rot, scl = sit_pose[mover]
            # Wait: Body / Foot local Y & Z map to world (Armature local axis check showed Body Y = -world Y, Z = -world Z! Wait: Foot/Body location is in Bone parent space = Bone!)
            pass

    # Compute exact parent-space shift via world vector -> armature inverse transform!
    inv_arm = arm.matrix_world.inverted().to_3x3()
    world_shift = mathutils.Vector((0.0, dy_world, dz_world))
    for mover in ("Body", "Foot.L", "Foot.R"):
        pb = arm.pose.bones.get(mover)
        if pb:
            # pb.location shifts in parent's bone rest space
            bone_rot_inv = pb.bone.matrix_local.to_3x3().inverted()
            local_delta = bone_rot_inv @ (inv_arm @ world_shift)
            loc, rot, scl = sit_pose[mover]
            sit_pose[mover] = (loc + local_delta, rot, scl)
    # Keep knees tucked nicely forward & avoid hyper-lifting feet past floor
    apply_pose_dict(arm, sit_pose)
    # Clamp Foot.L / Foot.R not below floor Z=0.02 and Torso slightly leaning forward over desk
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

    # Set clean seated hands-on-desk writing readiness base pose
    desk_pose = {k: (v[0].copy(), v[1].copy(), v[2].copy()) for k, v in sit_pose.items()}
    apply_pose_dict(arm, desk_pose)
    # Lean Torso slightly toward desk (+0.07 rad forward around +X)
    add_pose_delta(arm.pose.bones["Torso"], desk_pose["Torso"][1], arm, "Torso", [((1, 0, 0), 0.07)])
    # Position arms cleanly floating just above the 0.74m desk top (no fingertip dip past front lip)
    add_pose_delta(arm.pose.bones["UpperArm.R"], desk_pose["UpperArm.R"][1], arm, "UpperArm.R", [((1, 0, 0), -0.34), ((0, 1, 0), -0.18)])
    add_pose_delta(arm.pose.bones["LowerArm.R"], desk_pose["LowerArm.R"][1], arm, "LowerArm.R", [((1, 0, 0), -0.82), ((0, 0, 1), 0.34)])
    add_pose_delta(arm.pose.bones["UpperArm.L"], desk_pose["UpperArm.L"][1], arm, "UpperArm.L", [((1, 0, 0), -0.30), ((0, 1, 0), 0.18)])
    add_pose_delta(arm.pose.bones["LowerArm.L"], desk_pose["LowerArm.L"][1], arm, "LowerArm.L", [((1, 0, 0), -0.78), ((0, 0, 1), -0.30)])
    # Head looking gently down at notebook (+0.26 rad pitch down around +X)
    add_pose_delta(arm.pose.bones["Head"], desk_pose["Head"][1], arm, "Head", [((1, 0, 0), 0.26)])
    bpy.context.view_layer.update()
    base_ready = snapshot_current_pose(arm)

    def make_loop_clip(name, total_frames, frame_fn):
        act = bpy.data.actions.new(name)
        arm.animation_data.action = act
        step = 4
        frames = list(range(0, total_frames, step)) + [total_frames]
        for f in frames:
            phase = (f / total_frames) * math.tau
            apply_pose_dict(arm, base_ready)
            frame_fn(phase)
            keyframe_all_bones(arm, act, f)
        set_linear_or_bezier(act)
        return act

    def anim_write(hand):
        def fn(phase):
            s = math.sin(phase)
            c = math.cos(phase * 2.0)
            # Subtle breathing torso & head focus
            add_pose_delta(arm.pose.bones["Torso"], base_ready["Torso"][1], arm, "Torso", [((1, 0, 0), 0.018 * s)])
            add_pose_delta(arm.pose.bones["Head"], base_ready["Head"][1], arm, "Head", [((1, 0, 0), 0.025 * s), ((0, 0, 1), 0.05 * c)])
            if hand == "right":
                add_pose_delta(arm.pose.bones["LowerArm.R"], base_ready["LowerArm.R"][1], arm, "LowerArm.R", [((0, 0, 1), 0.14 * s), ((1, 0, 0), 0.06 * c)])
                add_pose_delta(arm.pose.bones["Palm.R"], base_ready["Palm.R"][1], arm, "Palm.R", [((0, 0, 1), 0.18 * math.sin(phase * 3.0))])
            else:
                # Left-handed writing rests right elbow off, moves left forearm sharply
                add_pose_delta(arm.pose.bones["LowerArm.L"], base_ready["LowerArm.L"][1], arm, "LowerArm.L", [((0, 0, 1), 0.15 * s), ((1, 0, 0), 0.06 * c)])
                add_pose_delta(arm.pose.bones["Palm.L"], base_ready["Palm.L"][1], arm, "Palm.L", [((0, 0, 1), -0.18 * math.sin(phase * 3.0))])
                add_pose_delta(arm.pose.bones["LowerArm.R"], base_ready["LowerArm.R"][1], arm, "LowerArm.R", [((1, 0, 0), 0.12)])
        return fn

    def anim_page_turn(phase):
        lift = max(0.0, math.sin(phase))
        sweep = math.sin(phase * 2.0) if phase < math.pi else 0.0
        add_pose_delta(arm.pose.bones["UpperArm.R"], base_ready["UpperArm.R"][1], arm, "UpperArm.R", [((1, 0, 0), -0.14 * lift), ((0, 0, 1), -0.16 * sweep)])
        add_pose_delta(arm.pose.bones["LowerArm.R"], base_ready["LowerArm.R"][1], arm, "LowerArm.R", [((1, 0, 0), -0.22 * lift), ((0, 0, 1), 0.22 * sweep)])
        add_pose_delta(arm.pose.bones["Head"], base_ready["Head"][1], arm, "Head", [((1, 0, 0), -0.05 * lift), ((0, 0, 1), -0.06 * lift)])

    def anim_look_around(phase):
        yaw = math.sin(phase) * 0.42
        tilt = math.sin(phase * 2.0) * 0.05
        add_pose_delta(arm.pose.bones["Neck"], base_ready["Neck"][1], arm, "Neck", [((0, 0, 1), yaw * 0.4)])
        add_pose_delta(arm.pose.bones["Head"], base_ready["Head"][1], arm, "Head", [((1, 0, 0), -0.22), ((0, 0, 1), yaw * 0.6), ((0, 1, 0), tilt)])
        add_pose_delta(arm.pose.bones["Torso"], base_ready["Torso"][1], arm, "Torso", [((0, 0, 1), yaw * 0.15)])

    def anim_fidget(phase):
        sh = math.sin(phase) * 0.055
        tap = abs(math.sin(phase * 4.0)) * 0.12
        add_pose_delta(arm.pose.bones["Torso"], base_ready["Torso"][1], arm, "Torso", [((0, 1, 0), sh), ((1, 0, 0), -0.04)])
        add_pose_delta(arm.pose.bones["Head"], base_ready["Head"][1], arm, "Head", [((1, 0, 0), -0.08), ((0, 0, 1), math.sin(phase * 2.0) * 0.14)])
        add_pose_delta(arm.pose.bones["LowerArm.L"], base_ready["LowerArm.L"][1], arm, "LowerArm.L", [((1, 0, 0), tap)])

    def anim_look_at_player(phase):
        s = math.sin(phase)
        add_pose_delta(arm.pose.bones["Torso"], base_ready["Torso"][1], arm, "Torso", [((1, 0, 0), -0.08 + 0.015 * s)])
        add_pose_delta(arm.pose.bones["Neck"], base_ready["Neck"][1], arm, "Neck", [((1, 0, 0), -0.10)])
        add_pose_delta(arm.pose.bones["Head"], base_ready["Head"][1], arm, "Head", [((1, 0, 0), -0.22 + 0.02 * s), ((0, 1, 0), 0.04 * s)])

    def anim_mimic_stare(phase):
        # Eerie unblinking stillness with slow uncanny 14-degree head cock
        cock = 0.24 + 0.04 * math.sin(phase)
        add_pose_delta(arm.pose.bones["Torso"], base_ready["Torso"][1], arm, "Torso", [((1, 0, 0), -0.10)])
        add_pose_delta(arm.pose.bones["Head"], base_ready["Head"][1], arm, "Head", [((1, 0, 0), -0.26), ((0, 1, 0), cock)])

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
    render_qa_preview(arm, clips[0], preview_png, add_classroom_furniture=True)
    arm.animation_data.action = clips[0]
    export_glb(out_path)
    print(f"Exported student -> {out_path} ({out_path.stat().st_size:,} bytes)")


def build_teacher_glb(raw_path, out_path, target_height, preview_png):
    clear_scene()
    bpy.ops.import_scene.gltf(filepath=str(raw_path))
    delete_helper_icospheres()
    arm = next(o for o in bpy.context.scene.objects if o.type == "ARMATURE")
    idle_act = bpy.data.actions["HumanArmature|Man_Idle"]
    walk_act = bpy.data.actions["HumanArmature|Man_Walk"]

    normalize_standing_height(arm, idle_act, target_height)

    # Keep artist-animated Idle and Walk cleanly renamed
    idle_act.name = "TeacherIdle"
    walk_act.name = "TeacherWalk"

    base_idle = capture_pose_dict(arm, idle_act, 10)

    def make_teacher_clip(name, total_frames, frame_fn):
        act = bpy.data.actions.new(name)
        arm.animation_data.action = act
        for f in list(range(0, total_frames, 3)) + [total_frames]:
            phase = (f / total_frames) * math.tau
            apply_pose_dict(arm, base_idle)
            frame_fn(phase)
            keyframe_all_bones(arm, act, f)
        set_linear_or_bezier(act)
        return act

    def anim_chalk(phase):
        sweep = math.sin(phase)
        bob = math.sin(phase * 2.0) * 0.06
        add_pose_delta(arm.pose.bones["UpperArm.R"], base_idle["UpperArm.R"][1], arm, "UpperArm.R", [((1, 0, 0), -1.35 + bob), ((0, 0, 1), -0.25 + 0.26 * sweep)])
        add_pose_delta(arm.pose.bones["LowerArm.R"], base_idle["LowerArm.R"][1], arm, "LowerArm.R", [((1, 0, 0), -0.55 + bob), ((0, 0, 1), 0.18 * sweep)])
        add_pose_delta(arm.pose.bones["Head"], base_idle["Head"][1], arm, "Head", [((1, 0, 0), -0.10), ((0, 0, 1), 0.10 * sweep)])

    def anim_look(phase):
        s = math.sin(phase)
        add_pose_delta(arm.pose.bones["Torso"], base_idle["Torso"][1], arm, "Torso", [((1, 0, 0), 0.02 * s)])
        add_pose_delta(arm.pose.bones["Head"], base_idle["Head"][1], arm, "Head", [((1, 0, 0), -0.04), ((0, 1, 0), 0.03 * s)])

    chalk_act = make_teacher_clip("TeacherChalkWrite", 60, anim_chalk)
    look_act = make_teacher_clip("TeacherLookAtPlayer", 60, anim_look)

    strip_other_actions({"TeacherIdle", "TeacherWalk", chalk_act.name, look_act.name})
    render_qa_preview(arm, idle_act, preview_png, add_classroom_furniture=False)
    arm.animation_data.action = idle_act
    export_glb(out_path)
    print(f"Exported teacher -> {out_path} ({out_path.stat().st_size:,} bytes)")


def main():
    build_student_glb(
        RAW_DIR / "quaternius_man.glb",
        OUT_DIR / "npc_student.glb",
        1.66,
        "HumanArmature|Man_Sitting",
        RENDER_DIR / "male_student.png",
    )
    build_student_glb(
        RAW_DIR / "quaternius_woman.glb",
        OUT_DIR / "npc_student_female.glb",
        1.60,
        "HumanArmature|Female_Sitting",
        RENDER_DIR / "female_student.png",
    )
    build_teacher_glb(
        RAW_DIR / "quaternius_suit.glb",
        OUT_DIR / "npc_teacher.glb",
        1.78,
        RENDER_DIR / "teacher.png",
    )


if __name__ == "__main__":
    main()
