"""Stage 6 (60fps Upgrade): Author 7 fluid biomechanical horror skeletal animations on 52-bone SubstituteRig."""
import math
from pathlib import Path

import bpy
from mathutils import Quaternion, Vector

PROJECT_DIR = Path(__file__).resolve().parent
RIGGED_BLEND = PROJECT_DIR / "delivery" / "the_substitute_rigged.blend"
ANIM_BLEND = PROJECT_DIR / "delivery" / "the_substitute_animated.blend"
ANIM_GLB = PROJECT_DIR / "delivery" / "the_substitute_animated.glb"
GAME_GLB = PROJECT_DIR.parent / "public" / "assets" / "models" / "the_substitute.glb"
RENDER_DIR = PROJECT_DIR / "renders" / "stage6_animations"


def reset_pose(arm_obj: bpy.types.Object) -> None:
    for pb in arm_obj.pose.bones:
        pb.rotation_mode = "XYZ"
        pb.rotation_euler = (0.0, 0.0, 0.0)
        pb.location = (0.0, 0.0, 0.0)
        pb.scale = (1.0, 1.0, 1.0)
    bpy.context.view_layer.update()


def set_pelvis_world_offset(arm_obj: bpy.types.Object, world_delta: Vector) -> None:
    pb = arm_obj.pose.bones["Pelvis"]
    rest_rot = (arm_obj.matrix_world.to_3x3() @ pb.bone.matrix_local.to_3x3()).inverted()
    pb.location = rest_rot @ world_delta


def set_local_euler(
    arm_obj: bpy.types.Object,
    bone_name: str,
    pitch_deg: float,
    yaw_deg: float,
    roll_deg: float,
) -> None:
    pb = arm_obj.pose.bones.get(bone_name)
    if not pb:
        return
    pb.rotation_mode = "XYZ"
    pb.rotation_euler = (
        math.radians(pitch_deg),
        math.radians(yaw_deg),
        math.radians(roll_deg),
    )


def aim_bone_world(
    arm_obj: bpy.types.Object,
    bone_name: str,
    target_world_dir: Vector,
    roll_deg: float = 0.0,
) -> None:
    bpy.context.view_layer.update()
    pb = arm_obj.pose.bones.get(bone_name)
    if not pb:
        return
    bone_w_mat = (arm_obj.matrix_world @ pb.matrix).to_3x3()
    cur_y = (bone_w_mat @ Vector((0.0, 1.0, 0.0))).normalized()
    des_y = target_world_dir.normalized()
    delta_q = cur_y.rotation_difference(des_y)
    if abs(roll_deg) > 1e-4:
        delta_q = Quaternion(des_y, math.radians(roll_deg)) @ delta_q

    new_w_rot = delta_q.to_matrix() @ bone_w_mat
    if pb.parent:
        parent_w = (arm_obj.matrix_world @ pb.parent.matrix).to_3x3()
        rest_rel = pb.parent.bone.matrix_local.to_3x3().inverted() @ pb.bone.matrix_local.to_3x3()
        local_mat = (parent_w @ rest_rel).inverted() @ new_w_rot
    else:
        rest_w = arm_obj.matrix_world.to_3x3() @ pb.bone.matrix_local.to_3x3()
        local_mat = rest_w.inverted() @ new_w_rot

    pb.rotation_mode = "XYZ"
    pb.rotation_euler = local_mat.to_euler("XYZ")
    bpy.context.view_layer.update()


def curl_finger_chain(
    arm_obj: bpy.types.Object,
    fname: str,
    suffix: str,
    angles_deg: tuple[float, float, float],
    side: float,
) -> None:
    bpy.context.view_layer.update()
    hand = arm_obj.pose.bones.get(f"Hand{suffix}")
    mid_base = arm_obj.pose.bones.get(f"Middle_01{suffix}")
    thumb_base = arm_obj.pose.bones.get(f"Thumb_01{suffix}")
    ring_base = arm_obj.pose.bones.get(f"Ring_01{suffix}")

    if hand and mid_base and thumb_base:
        knuckle_pt = arm_obj.matrix_world @ mid_base.head
        ring_pt = arm_obj.matrix_world @ (ring_base.head if ring_base else mid_base.head)
        thumb_pt = arm_obj.matrix_world @ thumb_base.head
        v_fwd = (knuckle_pt - (arm_obj.matrix_world @ hand.head)).normalized()
        v_lat = (thumb_pt - ring_pt).normalized()
        palm_inward = (v_fwd.cross(v_lat) if side < 0 else v_lat.cross(v_fwd)).normalized()
        thumb_inward = (palm_inward * 0.72 + (ring_pt - thumb_pt).normalized() * 0.68).normalized()
    else:
        palm_inward = Vector((-side, -0.5, 0.0)).normalized()
        thumb_inward = palm_inward

    target_dir = thumb_inward if fname == "Thumb" else palm_inward
    for seg_idx, deg in enumerate(angles_deg):
        bname = f"{fname}_0{seg_idx+1}{suffix}"
        pb = arm_obj.pose.bones.get(bname)
        if not pb:
            continue
        bpy.context.view_layer.update()
        cur_w = (arm_obj.matrix_world @ pb.matrix).to_3x3()
        cur_y = (cur_w @ Vector((0.0, 1.0, 0.0))).normalized()
        bend_axis = cur_y.cross(target_dir)
        if bend_axis.length < 1e-4:
            bend_axis = Vector((0.0, 0.0, 1.0))
        bend_axis.normalize()
        delta_q = Quaternion(bend_axis, math.radians(deg))
        new_w_rot = delta_q.to_matrix() @ cur_w
        if pb.parent:
            parent_w = (arm_obj.matrix_world @ pb.parent.matrix).to_3x3()
            rest_rel = pb.parent.bone.matrix_local.to_3x3().inverted() @ pb.bone.matrix_local.to_3x3()
            local_mat = (parent_w @ rest_rel).inverted() @ new_w_rot
        else:
            local_mat = new_w_rot
        pb.rotation_mode = "XYZ"
        pb.rotation_euler = local_mat.to_euler("XYZ")
        bpy.context.view_layer.update()


def curl_all_fingers(
    arm_obj: bpy.types.Object,
    suffix: str,
    curl_scale: float = 1.0,
    stagger: float = 0.0,
) -> None:
    side = +1.0 if suffix == ".L" else -1.0
    base_angles = {
        "Thumb": (18, 22, 16),
        "Index": (26, 34, 24),
        "Middle": (30, 38, 28),
        "Ring": (34, 42, 30),
        "Pinky": (38, 46, 34),
    }
    for idx, (fname, tup) in enumerate(base_angles.items()):
        s = curl_scale + stagger * (idx - 2) * 0.12
        curl_finger_chain(arm_obj, fname, suffix, (tup[0] * s, tup[1] * s, tup[2] * s), side)


def key_all_bones(arm_obj: bpy.types.Object, frame: int) -> None:
    bpy.context.view_layer.update()
    for pb in arm_obj.pose.bones:
        pb.keyframe_insert(data_path="rotation_euler", frame=frame)
        if pb.name == "Pelvis":
            pb.keyframe_insert(data_path="location", frame=frame)


def set_linear_fcurves(act: bpy.types.Action) -> None:
    """Use continuous linear tangents over dense 2-frame samples to eliminate AUTO_CLAMPED dead-stops."""
    if hasattr(act, "layers"):
        for layer in act.layers:
            for strip in layer.strips:
                for bag in strip.channelbags:
                    for fc in bag.fcurves:
                        for kp in fc.keyframe_points:
                            kp.interpolation = "LINEAR"
                        fc.update()


def begin_action(arm_obj: bpy.types.Object, name: str) -> bpy.types.Action:
    if not arm_obj.animation_data:
        arm_obj.animation_data_create()
    act = bpy.data.actions.new(name=name)
    arm_obj.animation_data.action = act
    reset_pose(arm_obj)
    return act


def push_to_nla(arm_obj: bpy.types.Object, act: bpy.types.Action, name: str, start_frame: int = 1) -> None:
    track = arm_obj.animation_data.nla_tracks.new()
    track.name = name
    strip = track.strips.new(name, start_frame, act)
    strip.name = name
    track.mute = False
    arm_obj.animation_data.action = None


def ease01(u: float) -> float:
    c = max(0.0, min(1.0, u))
    return c * c * (3.0 - 2.0 * c)


def smooth_out(u: float) -> float:
    c = max(0.0, min(1.0, u))
    return 1.0 - (1.0 - c) ** 3


def sample_frames(total_frames: int, step: int = 2) -> list[int]:
    frames = list(range(1, total_frames + 1, step))
    if frames[-1] != total_frames + 1:
        frames.append(total_frames + 1)
    return frames


def build_idle_stillness(arm: bpy.types.Object) -> bpy.types.Action:
    """180f (3.0s @ 60fps seamless loop): organic overlapping breath, shoulder heave, crooked head drift."""
    act = begin_action(arm, "IdleStillness")
    N = 180
    for f in sample_frames(N, step=3):
        t = (f - 1) / float(N)
        p1 = 2.0 * math.pi * t
        breath = math.sin(p1)
        lag = math.sin(p1 - 0.55)
        sway = math.sin(p1 * 1.0 + 0.4)

        reset_pose(arm)
        set_pelvis_world_offset(arm, Vector((0.012 * sway, 0.0, -0.012 + 0.008 * breath)))
        set_local_euler(arm, "Pelvis", 0.0, 2.5 * sway, -2.0 * sway)
        set_local_euler(arm, "Spine", -4.5 + 1.8 * breath, -1.5 * sway, 0.0)
        set_local_euler(arm, "Chest", -5.5 + 2.4 * lag, 2.0 * math.cos(p1), 1.5 * sway)
        set_local_euler(arm, "UpperChest", -4.0 + 1.8 * lag, 3.0 * math.sin(p1 - 0.8), -4.5)
        set_local_euler(arm, "Neck", -4.0 + 1.6 * lag, 4.5 * math.sin(p1 - 1.1), -5.0 + 3.0 * math.sin(p1 - 0.7))
        set_local_euler(arm, "Head", -5.5 + 2.0 * lag, 6.5 * math.sin(p1 - 1.3), -6.5 + 4.0 * math.sin(p1 - 0.9))

        aim_bone_world(arm, "UpperArm.L", Vector((0.28 + 0.02 * sway, -0.14 - 0.04 * lag, -0.94)))
        aim_bone_world(arm, "Forearm.L", Vector((0.18, -0.34 - 0.05 * lag, -0.92)))
        aim_bone_world(arm, "Hand.L", Vector((0.10, -0.36 - 0.06 * lag, -0.92)))
        aim_bone_world(arm, "UpperArm.R", Vector((-0.26 + 0.02 * sway, -0.18 - 0.04 * lag, -0.92)))
        aim_bone_world(arm, "Forearm.R", Vector((-0.14, -0.40 - 0.05 * lag, -0.90)))
        aim_bone_world(arm, "Hand.R", Vector((-0.08, -0.42 - 0.06 * lag, -0.90)))

        curl_all_fingers(arm, ".L", 0.65 + 0.18 * math.sin(p1 - 0.4), stagger=0.35)
        curl_all_fingers(arm, ".R", 0.72 + 0.18 * math.cos(p1 - 0.6), stagger=-0.35)
        key_all_bones(arm, f)

    set_linear_fcurves(act)
    return act


def build_hallucination_stare(arm: bpy.types.Object) -> bpy.types.Action:
    """150f (2.5s @ 60fps loop): fluid beckoning creep broken by a sharp 8-frame neck snap twitch."""
    act = begin_action(arm, "HallucinationStare")
    N = 150
    for f in sample_frames(N, step=2):
        t = (f - 1) / float(N)
        p1 = 2.0 * math.pi * t
        creep = 0.5 - 0.5 * math.cos(p1)  # smooth 0 -> 1 -> 0 over loop

        # Razor-sharp horror twitch pulse centered around t = 0.62
        twitch = 0.0
        dt_tw = abs(t - 0.62)
        if dt_tw < 0.045:
            twitch = math.sin((1.0 - dt_tw / 0.045) * math.pi * 0.5)

        reset_pose(arm)
        set_pelvis_world_offset(arm, Vector((0.015 * math.sin(p1), -0.02 * creep, -0.025)))
        set_local_euler(arm, "Spine", -7.0 - 3.0 * creep, 0.0, -2.5)
        set_local_euler(arm, "Chest", -6.5 - 2.5 * creep, 2.0 * math.sin(p1), -3.5)
        set_local_euler(arm, "UpperChest", -6.0, 3.0 - 6.0 * twitch, -5.0 + 10.0 * twitch)
        set_local_euler(arm, "Neck", -4.0 - 3.0 * creep, 3.0 - 16.0 * twitch, -16.0 + 38.0 * twitch)
        set_local_euler(arm, "Head", -5.0, 5.0 - 20.0 * twitch, -26.0 - 12.0 * creep + 56.0 * twitch)

        aim_bone_world(arm, "UpperArm.L", Vector((0.28, -0.15 - 0.06 * creep, -0.94)))
        aim_bone_world(arm, "Forearm.L", Vector((0.18, -0.35 - 0.05 * creep, -0.92)))
        aim_bone_world(arm, "Hand.L", Vector((0.10, -0.38, -0.92)))

        arm_z = -0.35 + 0.55 * creep + 0.06 * math.sin(p1 * 2.0)
        aim_bone_world(arm, "Clavicle.R", Vector((-0.82, -0.40 * creep, 0.16)))
        aim_bone_world(arm, "UpperArm.R", Vector((-0.24, -0.84, arm_z)))
        aim_bone_world(arm, "Forearm.R", Vector((-0.08, -0.93, arm_z + 0.22)))
        aim_bone_world(arm, "Hand.R", Vector((-0.02, -0.94, arm_z + 0.10)))
        curl_all_fingers(arm, ".L", 0.58)
        curl_all_fingers(arm, ".R", 0.65 + 0.35 * creep + 0.25 * twitch, stagger=0.4)
        key_all_bones(arm, f)

    set_linear_fcurves(act)
    return act


def build_doorway_peek(arm: bpy.types.Object) -> bpy.types.Action:
    """108f (1.8s @ 60fps once): fast lean-out with subtle overshoot, tense breathing stare, whiplash recoil."""
    act = begin_action(arm, "DoorwayPeek")
    N = 108
    for f in range(1, N + 1, 2):
        t = (f - 1) / float(N - 1)
        if t < 0.24:
            u = smooth_out(t / 0.24)
            reach = u * (1.0 + 0.06 * math.sin(u * math.pi))
        elif t < 0.72:
            reach = 1.0 + 0.02 * math.sin((t - 0.24) * 18.0)
        else:
            u = ease01((t - 0.72) / 0.28)
            reach = 1.0 - 0.94 * u

        lean = -18.0 * reach
        yaw = -15.0 * reach
        reset_pose(arm)
        set_pelvis_world_offset(arm, Vector((-0.085 * reach, -0.04 * reach, -0.02 * reach)))
        set_local_euler(arm, "Pelvis", -3.0, yaw * 0.25, lean * 0.25)
        set_local_euler(arm, "Spine", -6.0, yaw * 0.3, lean * 0.45)
        set_local_euler(arm, "Chest", -8.0, yaw * 0.4, lean * 0.55)
        set_local_euler(arm, "UpperChest", -6.0, yaw * 0.3, lean * 0.45)
        set_local_euler(arm, "Neck", -4.0, yaw * 0.5, lean * 0.45)
        set_local_euler(arm, "Head", -3.0, -yaw * 0.6, lean * 0.55)

        aim_bone_world(arm, "Clavicle.R", Vector((-0.80, -0.44 * reach, 0.14)))
        aim_bone_world(arm, "UpperArm.R", Vector((-0.34, -0.70 * reach, -0.45 + 0.52 * reach)))
        aim_bone_world(arm, "Forearm.R", Vector((-0.20, -0.90 * reach, 0.15 + 0.32 * reach)))
        aim_bone_world(arm, "Hand.R", Vector((-0.14, -0.92 * max(0.2, reach), 0.22)))
        aim_bone_world(arm, "UpperArm.L", Vector((0.30, 0.08, -0.94)))
        aim_bone_world(arm, "Forearm.L", Vector((0.20, -0.20, -0.95)))
        curl_all_fingers(arm, ".R", 0.72 + 0.32 * reach)
        curl_all_fingers(arm, ".L", 0.45)
        key_all_bones(arm, f)

    set_linear_fcurves(act)
    return act


def build_gait_cycle(
    arm: bpy.types.Object,
    name: str,
    total_frames: int,
    hunch_deg: float,
    stride_amp: float,
    bob_amp: float,
    reach_forward: float,
    head_jitter_amp: float,
) -> bpy.types.Action:
    """
    Fluid continuous 4-phase predatory gait cycle (Contact -> Down -> Passing -> Up) at 60fps.
    Produces real knee flexion during leg recovery, pelvis double-bob, hip-shoulder counter-rotation,
    and stabilized predatory head-lock on target.
    """
    act = begin_action(arm, name)
    for f in sample_frames(total_frames, step=2):
        t = (f - 1) / float(total_frames)
        p = 2.0 * math.pi * t
        s_l = math.sin(p)
        s_r = math.sin(p + math.pi)
        c_l = math.cos(p)
        c_r = math.cos(p + math.pi)
        bob = math.cos(2.0 * p)  # 2 peaks per stride cycle

        # Knee recovery bend peaks while thigh swings forward through passing phase (c > 0)
        knee_l = max(0.14, 0.28 + 0.56 * max(0.0, c_l))
        knee_r = max(0.14, 0.28 + 0.56 * max(0.0, c_r))
        # Shin pitches backward (+Y) on push-off & knee bend, forward (-Y) before heel strike
        shin_y_l = -s_l * stride_amp * 0.35 + knee_l * 0.85
        shin_y_r = -s_r * stride_amp * 0.35 + knee_r * 0.85

        reset_pose(arm)
        set_pelvis_world_offset(
            arm,
            Vector((0.028 * c_l, -0.025 * reach_forward, -0.065 + bob_amp * bob)),
        )
        pelv_yaw = 8.5 * s_l
        set_local_euler(arm, "Pelvis", -hunch_deg * 0.25, pelv_yaw, 4.0 * c_l)
        set_local_euler(arm, "Spine", -hunch_deg * 0.45, -pelv_yaw * 0.6, -2.5 * c_l)
        set_local_euler(arm, "Chest", -hunch_deg * 0.48, -pelv_yaw * 0.75, 0.0)
        set_local_euler(arm, "UpperChest", -hunch_deg * 0.35, -pelv_yaw * 0.4, 3.0 * s_l)
        set_local_euler(arm, "Neck", hunch_deg * 0.55, pelv_yaw * 0.35, -8.0 + head_jitter_amp * math.sin(2.0 * p))
        set_local_euler(arm, "Head", hunch_deg * 0.65, pelv_yaw * 0.25, -12.0 + head_jitter_amp * math.cos(3.0 * p))

        # Predatory striding legs (negative Y = forward in Blender)
        aim_bone_world(arm, "Thigh.L", Vector((0.07, -s_l * stride_amp - 0.10, -0.92)))
        aim_bone_world(arm, "Shin.L", Vector((0.04, shin_y_l, -0.90)))
        aim_bone_world(arm, "Foot.L", Vector((0.03, -0.88 - 0.10 * s_l, -0.20 + 0.18 * max(0.0, -c_l))))

        aim_bone_world(arm, "Thigh.R", Vector((-0.07, -s_r * stride_amp - 0.10, -0.92)))
        aim_bone_world(arm, "Shin.R", Vector((-0.04, shin_y_r, -0.90)))
        aim_bone_world(arm, "Foot.R", Vector((-0.03, -0.88 - 0.10 * s_r, -0.20 + 0.18 * max(0.0, -c_r))))

        # Counter-rotating elongated clawed arms reaching forward
        swing_l = -s_l * 0.42 - reach_forward * 0.55
        swing_r = -s_r * 0.42 - reach_forward * 0.65
        aim_bone_world(arm, "Clavicle.L", Vector((0.78, -0.35 - 0.18 * s_r, 0.14)))
        aim_bone_world(arm, "Clavicle.R", Vector((-0.78, -0.35 - 0.18 * s_l, 0.14)))

        aim_bone_world(arm, "UpperArm.L", Vector((0.26, swing_l, -0.78 + 0.48 * reach_forward)))
        aim_bone_world(arm, "Forearm.L", Vector((0.10, -0.88 - 0.10 * reach_forward, -0.22 + 0.45 * reach_forward)))
        aim_bone_world(arm, "Hand.L", Vector((0.06, -0.96, 0.05 + 0.12 * s_r)))

        aim_bone_world(arm, "UpperArm.R", Vector((-0.26, swing_r, -0.74 + 0.54 * reach_forward)))
        aim_bone_world(arm, "Forearm.R", Vector((-0.10, -0.90 - 0.08 * reach_forward, -0.18 + 0.48 * reach_forward)))
        aim_bone_world(arm, "Hand.R", Vector((-0.06, -0.96, 0.08 + 0.12 * s_l)))

        curl_all_fingers(arm, ".L", 0.55 + 0.30 * reach_forward, stagger=0.25)
        curl_all_fingers(arm, ".R", 0.62 + 0.32 * reach_forward, stagger=-0.25)
        key_all_bones(arm, f)

    set_linear_fcurves(act)
    return act


def build_shoulder_grab_reach(arm: bpy.types.Object) -> bpy.types.Action:
    """60f (1.0s @ 60fps once): snappy anticipation dip then relentless right-claw lunge onto shoulder."""
    act = begin_action(arm, "ShoulderGrabReach")
    N = 60
    for f in range(1, N + 1, 2):
        t = (f - 1) / float(N - 1)
        # Fast surge reaching peak by t=0.68 with tense creeping settle
        r = smooth_out(min(1.0, t / 0.68))
        tremor = math.sin(t * 26.0) * 0.015 if t > 0.65 else 0.0
        tp = -4.0 - 11.0 * r
        ht = -8.0 - 15.0 * r + tremor * 120.0

        reset_pose(arm)
        set_pelvis_world_offset(arm, Vector((0.0, -0.055 * r, -0.03 * r)))
        set_local_euler(arm, "Spine", tp * 0.45, -4.5 * r, -3.0 * r)
        set_local_euler(arm, "Chest", tp * 0.55, -5.5 * r, -3.0 * r)
        set_local_euler(arm, "UpperChest", tp * 0.4, -3.0 * r, -2.0 * r)
        set_local_euler(arm, "Neck", 5.0 * r, 4.0 * r, ht * 0.45)
        set_local_euler(arm, "Head", 6.0 * r, 6.0 * r, ht)

        aim_bone_world(arm, "Clavicle.R", Vector((-0.78, -0.54 * r, 0.22 * r)))
        aim_bone_world(arm, "UpperArm.R", Vector((-0.20, -0.86 * r - 0.10, -0.50 + 0.90 * r)))
        aim_bone_world(arm, "Forearm.R", Vector((0.06, -0.94 * r - 0.06, -0.34 + 0.52 * r)))
        aim_bone_world(arm, "Hand.R", Vector((0.12, -0.88, -0.36)))

        aim_bone_world(arm, "Clavicle.L", Vector((0.82, -0.30 * r, 0.12)))
        aim_bone_world(arm, "UpperArm.L", Vector((0.36, -0.54 * r - 0.12, -0.78 + 0.44 * r)))
        aim_bone_world(arm, "Forearm.L", Vector((0.18, -0.84 * r - 0.10, -0.20 + 0.36 * r)))
        aim_bone_world(arm, "Hand.L", Vector((0.10, -0.90, 0.08)))

        curl_all_fingers(arm, ".R", 0.35 + 0.78 * r)
        curl_all_fingers(arm, ".L", 0.45 + 0.45 * r)
        key_all_bones(arm, f)

    set_linear_fcurves(act)
    return act


def build_shoulder_grab_scream(arm: bpy.types.Object) -> bpy.types.Action:
    """72f (1.2s @ 60fps once): explosive 8-frame whiplash snap + frantic high-frequency skull/claw convulsion."""
    act = begin_action(arm, "ShoulderGrabScream")
    N = 72
    for f in range(1, N + 1, 2):
        t = (f - 1) / float(N - 1)
        snap = smooth_out(min(1.0, t / 0.14))
        chatter = math.sin(t * 48.0) * math.cos(t * 29.0) * (1.0 - 0.35 * t)

        ty = -0.02 - 0.11 * snap
        tp = -12.0 - 11.0 * snap
        nr = -8.0 + 24.0 * chatter
        hy = 18.0 * chatter
        hr = -12.0 + 32.0 * chatter

        reset_pose(arm)
        set_pelvis_world_offset(arm, Vector((0.0, ty, -0.04)))
        set_local_euler(arm, "Spine", tp * 0.45, 0.0, 0.0)
        set_local_euler(arm, "Chest", tp * 0.55, hy * 0.15, 0.0)
        set_local_euler(arm, "UpperChest", tp * 0.4, -hy * 0.15, nr * 0.25)
        set_local_euler(arm, "Neck", 12.0, hy * 0.45, nr)
        set_local_euler(arm, "Head", 16.0, hy, hr)

        up = 0.55 + 0.45 * snap
        aim_bone_world(arm, "Clavicle.L", Vector((0.76, -0.52, 0.26)))
        aim_bone_world(arm, "Clavicle.R", Vector((-0.76, -0.52, 0.26)))
        aim_bone_world(arm, "UpperArm.L", Vector((0.28, -0.84, 0.26 * up)))
        aim_bone_world(arm, "Forearm.L", Vector((0.08, -0.94, 0.34 * up)))
        aim_bone_world(arm, "Hand.L", Vector((0.04, -0.96, 0.18)))
        aim_bone_world(arm, "UpperArm.R", Vector((-0.28, -0.84, 0.26 * up)))
        aim_bone_world(arm, "Forearm.R", Vector((-0.08, -0.94, 0.34 * up)))
        aim_bone_world(arm, "Hand.R", Vector((-0.04, -0.96, 0.18)))

        curl_all_fingers(arm, ".L", 0.88 + 0.14 * chatter, stagger=0.25)
        curl_all_fingers(arm, ".R", 0.88 - 0.14 * chatter, stagger=-0.25)
        key_all_bones(arm, f)

    set_linear_fcurves(act)
    return act


def setup_studio():
    scene = bpy.context.scene
    engines = ["BLENDER_EEVEE_NEXT", "BLENDER_EEVEE", "CYCLES"]
    available = {e.identifier for e in bpy.types.RenderSettings.bl_rna.properties["engine"].enum_items}
    scene.render.engine = next((c for c in engines if c in available), "CYCLES")
    scene.render.resolution_x = 900
    scene.render.resolution_y = 900
    scene.render.image_settings.file_format = "PNG"

    world = bpy.data.worlds.new("AnimWorld")
    scene.world = world
    bg = world.node_tree.nodes.get("Background") if world.node_tree else None
    if bg:
        bg.inputs[0].default_value = (0.06, 0.065, 0.075, 1.0)
        bg.inputs[1].default_value = 0.72

    def add_area(name, loc, tgt, energy, color):
        ld = bpy.data.lights.new(name, "AREA")
        ld.energy = energy
        ld.color = color
        ld.size = 2.5
        lo = bpy.data.objects.new(name, ld)
        lo.location = Vector(loc)
        lo.rotation_euler = (Vector(tgt) - Vector(loc)).normalized().to_track_quat("-Z", "Y").to_euler()
        scene.collection.objects.link(lo)

    add_area("Key", (1.6, -3.7, 2.7), (0, 0, 1.15), 220.0, (1.0, 0.96, 0.92))
    add_area("Fill", (-2.0, -3.1, 1.9), (0, 0, 1.15), 110.0, (0.76, 0.85, 1.0))
    add_area("Rim", (0.0, 3.6, 2.8), (0, 0, 1.2), 195.0, (0.88, 0.95, 1.0))

    cam_d = bpy.data.cameras.new("AnimCam")
    cam_d.clip_start = 0.01
    cam = bpy.data.objects.new("AnimCam", cam_d)
    scene.collection.objects.link(cam)
    scene.camera = cam
    return cam


def render_clip_keyframes(
    arm: bpy.types.Object,
    cam: bpy.types.Object,
    act: bpy.types.Action,
    frames: list[int],
    cam_pos: tuple[float, float, float],
    cam_tgt: tuple[float, float, float],
    prefix: str,
) -> list[str]:
    arm.animation_data.action = act
    cam.location = Vector(cam_pos)
    cam.data.lens = 42.0
    cam.rotation_euler = (Vector(cam_tgt) - Vector(cam_pos)).normalized().to_track_quat("-Z", "Y").to_euler()
    outs = []
    for f in frames:
        bpy.context.scene.frame_set(f)
        bpy.context.view_layer.update()
        out = RENDER_DIR / f"{prefix}_f{f:03d}.png"
        bpy.context.scene.render.filepath = str(out)
        bpy.ops.render.render(write_still=True)
        outs.append(str(out))
    arm.animation_data.action = None
    return outs


def select_only(objs) -> None:
    bpy.ops.object.select_all(action="DESELECT")
    for o in objs:
        o.select_set(True)
    if objs:
        bpy.context.view_layer.objects.active = objs[0]


def main() -> None:
    RENDER_DIR.mkdir(parents=True, exist_ok=True)
    bpy.ops.wm.open_mainfile(filepath=str(RIGGED_BLEND))
    scene = bpy.context.scene
    scene.render.fps = 60

    arm = bpy.data.objects["SubstituteRig"]
    deform = bpy.data.objects["Substitute_Deform"]
    orig_ref = bpy.data.objects.get("Substitute_Original_Ref")
    if orig_ref:
        orig_ref.hide_render = True
        orig_ref.hide_set(True)

    if arm.animation_data:
        for tr in list(arm.animation_data.nla_tracks):
            arm.animation_data.nla_tracks.remove(tr)
        arm.animation_data.action = None

    clips = [
        ("IdleStillness", build_idle_stillness(arm), [1], (0.65, -3.55, 1.32), (0.0, 0.0, 1.15)),
        ("HallucinationStare", build_hallucination_stare(arm), [93], (0.65, -3.35, 1.35), (0.0, 0.0, 1.25)),
        ("DoorwayPeek", build_doorway_peek(arm), [45], (0.55, -3.25, 1.38), (0.0, 0.0, 1.28)),
        (
            "PredatorStalk",
            build_gait_cycle(arm, "PredatorStalk", 48, hunch_deg=18.0, stride_amp=0.52, bob_amp=0.035, reach_forward=0.68, head_jitter_amp=4.0),
            [13, 37],
            (1.95, -2.95, 1.30),
            (0.0, -0.05, 1.05),
        ),
        (
            "CorridorLunge",
            build_gait_cycle(arm, "CorridorLunge", 36, hunch_deg=26.0, stride_amp=0.68, bob_amp=0.048, reach_forward=0.96, head_jitter_amp=14.0),
            [9, 27],
            (1.55, -3.20, 1.32),
            (0.0, -0.10, 1.10),
        ),
        ("ShoulderGrabReach", build_shoulder_grab_reach(arm), [45], (-1.45, -2.95, 1.48), (-0.08, -0.25, 1.38)),
        ("ShoulderGrabScream", build_shoulder_grab_scream(arm), [15], (0.45, -2.45, 1.55), (0.0, -0.20, 1.48)),
    ]

    cam = setup_studio()
    rendered_paths: list[str] = []
    for name, act, sample_frames, cpos, ctgt in clips:
        rendered_paths.extend(render_clip_keyframes(arm, cam, act, sample_frames, cpos, ctgt, name))

    reset_pose(arm)
    for name, act, *_ in clips:
        push_to_nla(arm, act, name, 1)

    for img in bpy.data.images:
        if img.size[0] > 0 and not img.packed_file:
            try:
                img.pack()
            except Exception:
                pass

    bpy.ops.wm.save_as_mainfile(filepath=str(ANIM_BLEND))

    select_only([arm, deform])
    bpy.ops.export_scene.gltf(
        filepath=str(ANIM_GLB),
        export_format="GLB",
        use_selection=True,
        export_skins=True,
        export_all_influences=False,
        export_animations=True,
        export_animation_mode="NLA_TRACKS",
        export_nla_strips=True,
        export_bake_animation=True,
        export_frame_step=2,
        export_apply=False,
        export_yup=True,
        export_materials="EXPORT",
    )

    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=str(ANIM_GLB))
    bpy.context.view_layer.update()

    re_arms = [o for o in bpy.context.scene.objects if o.type == "ARMATURE"]
    re_arm = re_arms[0]
    bone_shapes = {pb.custom_shape for pb in re_arm.pose.bones if pb.custom_shape is not None}
    re_meshes = [o for o in bpy.context.scene.objects if o.type == "MESH" and o not in bone_shapes]
    re_mesh = re_meshes[0]
    re_tris = sum(max(1, len(p.vertices) - 2) for p in re_mesh.data.polygons)
    re_unweighted = sum(1 for v in re_mesh.data.vertices if sum(g.weight for g in v.groups) < 1e-4)
    action_names = sorted(a.name for a in bpy.data.actions)

    GAME_GLB.parent.mkdir(parents=True, exist_ok=True)
    GAME_GLB.write_bytes(ANIM_GLB.read_bytes())

    print(
        f"STAGE6_OK: anim_glb={ANIM_GLB.stat().st_size} game_glb={GAME_GLB.stat().st_size} "
        f"bones={len(re_arm.data.bones)} tris={re_tris} unweighted={re_unweighted} "
        f"actions={action_names} renders={len(rendered_paths)}"
    )


if __name__ == "__main__":
    main()
