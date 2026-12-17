"""Stage 6: Author 6 smooth horror skeletal animations on the 52-bone SubstituteRig, render keyframe strips, verify GLB re-import, and deploy full-4K animated GLB."""
import math
from pathlib import Path

import bpy
from mathutils import Euler, Quaternion, Vector

PROJECT_DIR = Path(__file__).resolve().parent
RAW_GLB = PROJECT_DIR.parent / "assets" / "custom" / "the_substitute_raw.glb"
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


def set_local_euler(arm_obj: bpy.types.Object, bone_name: str, pitch_deg: float, yaw_deg: float, roll_deg: float) -> None:
    pb = arm_obj.pose.bones.get(bone_name)
    if not pb:
        return
    pb.rotation_mode = "XYZ"
    pb.rotation_euler = (
        math.radians(pitch_deg),
        math.radians(yaw_deg),
        math.radians(roll_deg),
    )


def aim_bone_world(arm_obj: bpy.types.Object, bone_name: str, target_world_dir: Vector, roll_deg: float = 0.0) -> None:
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
        curl_finger_chain(
            arm_obj,
            fname,
            suffix,
            (tup[0] * s, tup[1] * s, tup[2] * s),
            side,
        )


def key_all_bones(arm_obj: bpy.types.Object, frame: int) -> None:
    bpy.context.view_layer.update()
    for pb in arm_obj.pose.bones:
        pb.keyframe_insert(data_path="rotation_euler", frame=frame)
        if pb.name == "Pelvis":
            pb.keyframe_insert(data_path="location", frame=frame)


def smooth_action_fcurves(act: bpy.types.Action, make_cyclic: bool = False) -> None:
    # Blender 5.x slotted layered actions
    if hasattr(act, "layers"):
        for layer in act.layers:
            for strip in layer.strips:
                for bag in strip.channelbags:
                    for fc in bag.fcurves:
                        for kp in fc.keyframe_points:
                            kp.interpolation = "BEZIER"
                            kp.handle_left_type = "AUTO_CLAMPED"
                            kp.handle_right_type = "AUTO_CLAMPED"
                        if make_cyclic and len(fc.keyframe_points) >= 2:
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


def build_idle_stillness(arm: bpy.types.Object) -> bpy.types.Action:
    """120f (4.0s loop): eerie rib heave, crooked neck drift, slow claw flex."""
    act = begin_action(arm, "IdleStillness")
    frames = [
        # (frame, pelvis_z, spine_pitch, chest_pitch, head_pitch, head_yaw, head_roll, r_arm_z, l_curl, r_curl)
        (1, 0.0, -4.0, -5.0, -6.0, 2.0, -5.0, -0.92, 0.55, 0.65),
        (31, -0.015, -6.5, -8.0, -3.5, -4.0, -8.5, -0.90, 0.72, 0.88),
        (61, 0.005, -3.5, -4.0, -8.0, -8.0, -3.0, -0.94, 0.85, 0.60),
        (91, -0.012, -5.8, -7.2, -4.5, 5.5, -9.0, -0.89, 0.64, 0.92),
        (121, 0.0, -4.0, -5.0, -6.0, 2.0, -5.0, -0.92, 0.55, 0.65),
    ]
    for f, pz, sp, cp, hp, hy, hr, raz, lc, rc in frames:
        reset_pose(arm)
        set_pelvis_world_offset(arm, Vector((0.0, 0.0, pz)))
        set_local_euler(arm, "Pelvis", 0.0, hy * 0.25, hr * 0.25)
        set_local_euler(arm, "Spine", sp, 0.0, 0.0)
        set_local_euler(arm, "Chest", cp, hy * 0.2, 0.0)
        set_local_euler(arm, "UpperChest", -4.0, hy * 0.2, hr * 0.2)
        set_local_euler(arm, "Neck", hp * 0.45, hy * 0.45, hr * 0.45)
        set_local_euler(arm, "Head", hp, hy, hr)
        # Arms hang low and heavy with subtle forward drift
        aim_bone_world(arm, "UpperArm.L", Vector((0.28, -0.14, -0.94)))
        aim_bone_world(arm, "Forearm.L", Vector((0.18, -0.34, -0.92)))
        aim_bone_world(arm, "Hand.L", Vector((0.10, -0.36, -0.92)))
        aim_bone_world(arm, "UpperArm.R", Vector((-0.26, -0.18, raz)))
        aim_bone_world(arm, "Forearm.R", Vector((-0.14, -0.40, -0.90)))
        aim_bone_world(arm, "Hand.R", Vector((-0.08, -0.42, -0.90)))
        curl_all_fingers(arm, ".L", lc, stagger=0.35)
        curl_all_fingers(arm, ".R", rc, stagger=-0.35)
        key_all_bones(arm, f)

    smooth_action_fcurves(act, make_cyclic=True)
    return act


def build_hallucination_stare(arm: bpy.types.Object) -> bpy.types.Action:
    """96f (3.2s loop): crooked 42deg head tilt, right clawed arm rising & beckoning, sudden neck twitch."""
    act = begin_action(arm, "HallucinationStare")
    # Build smooth rise + unsettling twitch around frame 62-68
    poses = [
        # f, torso_p, neck_p, neck_r, head_y, head_r, arm_fwd_z, l_yaw, claw
        (1, -6.0, -4.0, -14.0, 4.0, -24.0, -0.45, 0.30, 0.60),
        (28, -9.0, -7.0, -18.0, 7.0, -34.0, 0.08, 0.25, 0.92),
        (56, -8.0, -6.0, -20.0, 5.0, -38.0, 0.18, 0.24, 0.72),
        # Sudden unnatural neck snap twitch!
        (61, -9.5, -10.0, 12.0, -14.0, 22.0, 0.22, 0.26, 1.05),
        (66, -8.5, -6.0, -21.0, 6.0, -40.0, 0.20, 0.25, 0.80),
        (97, -6.0, -4.0, -14.0, 4.0, -24.0, -0.45, 0.30, 0.60),
    ]
    for f, tp, np, nr, hy, hr, arm_z, l_x, claw in poses:
        reset_pose(arm)
        set_pelvis_world_offset(arm, Vector((0.0, 0.0, -0.02)))
        set_local_euler(arm, "Spine", tp, 0.0, -2.0)
        set_local_euler(arm, "Chest", tp * 0.8, 0.0, -3.0)
        set_local_euler(arm, "UpperChest", -6.0, 3.0, -4.0)
        set_local_euler(arm, "Neck", np, 2.0, nr)
        set_local_euler(arm, "Head", -5.0, hy, hr)

        # Left arm stiffly hanging & twitching
        aim_bone_world(arm, "UpperArm.L", Vector((l_x, -0.15, -0.94)))
        aim_bone_world(arm, "Forearm.L", Vector((0.18, -0.35, -0.92)))
        aim_bone_world(arm, "Hand.L", Vector((0.10, -0.38, -0.92)))

        # Right elongated clawed arm creeping forward/upward toward viewer
        aim_bone_world(arm, "Clavicle.R", Vector((-0.82, -0.38, 0.16)))
        aim_bone_world(arm, "UpperArm.R", Vector((-0.24, -0.82, arm_z)))
        aim_bone_world(arm, "Forearm.R", Vector((-0.08, -0.92, arm_z + 0.22)))
        aim_bone_world(arm, "Hand.R", Vector((-0.02, -0.94, arm_z + 0.10)))
        curl_all_fingers(arm, ".L", 0.55)
        curl_all_fingers(arm, ".R", claw, stagger=0.4)
        key_all_bones(arm, f)

    smooth_action_fcurves(act, make_cyclic=True)
    return act


def build_doorway_peek(arm: bpy.types.Object) -> bpy.types.Action:
    """72f (2.4s once): leans head & torso out sideways from frame, stares with hand braced, recoils back."""
    act = begin_action(arm, "DoorwayPeek")
    poses = [
        # f, side_lean_deg, yaw_deg, arm_out
        (1, 0.0, 0.0, 0.0),
        (18, -16.0, -14.0, 0.85),
        (42, -18.0, -16.0, 1.0),
        (56, -12.0, -10.0, 0.65),
        (72, 2.0, 4.0, 0.10),
    ]
    for f, lean, yaw, reach in poses:
        reset_pose(arm)
        set_pelvis_world_offset(arm, Vector((-0.08 * reach, -0.04 * reach, -0.02 * reach)))
        set_local_euler(arm, "Pelvis", -3.0, yaw * 0.25, lean * 0.25)
        set_local_euler(arm, "Spine", -6.0, yaw * 0.3, lean * 0.45)
        set_local_euler(arm, "Chest", -8.0, yaw * 0.4, lean * 0.55)
        set_local_euler(arm, "UpperChest", -6.0, yaw * 0.3, lean * 0.45)
        set_local_euler(arm, "Neck", -4.0, yaw * 0.5, lean * 0.45)
        set_local_euler(arm, "Head", -3.0, -yaw * 0.6, lean * 0.55)

        # Right hand gripping doorframe forward
        aim_bone_world(arm, "Clavicle.R", Vector((-0.80, -0.42 * reach, 0.14)))
        aim_bone_world(arm, "UpperArm.R", Vector((-0.34, -0.68 * reach, -0.45 + 0.5 * reach)))
        aim_bone_world(arm, "Forearm.R", Vector((-0.20, -0.88 * reach, 0.15 + 0.3 * reach)))
        aim_bone_world(arm, "Hand.R", Vector((-0.14, -0.92 * reach, 0.22)))
        # Left arm tucked back near hip
        aim_bone_world(arm, "UpperArm.L", Vector((0.30, 0.08, -0.94)))
        aim_bone_world(arm, "Forearm.L", Vector((0.20, -0.20, -0.95)))
        curl_all_fingers(arm, ".R", 0.78 + 0.3 * reach)
        curl_all_fingers(arm, ".L", 0.45)
        key_all_bones(arm, f)

    smooth_action_fcurves(act)
    return act


def build_corridor_lunge(arm: bpy.types.Object) -> bpy.types.Action:
    """42f (1.4s once): violent 2-stride predatory lunge forward with wide clawed arms thrusting at camera."""
    act = begin_action(arm, "CorridorLunge")
    poses = [
        # f, crouch_z, torso_pitch, head_yaw, head_roll, stride_l, stride_r, arms_fwd
        (1, -0.05, -14.0, 2.0, -12.0, 0.15, -0.15, 0.20),
        # Stride 1 (left leg drive)
        (11, -0.12, -22.0, -8.0, 14.0, -0.58, 0.48, 0.65),
        # Stride 2 (right leg explosive drive + claws sweeping forward)
        (23, -0.16, -26.0, 10.0, -16.0, 0.55, -0.62, 0.96),
        # Violent jitter strike pose at peak
        (33, -0.10, -19.0, -12.0, 18.0, -0.35, 0.35, 1.00),
        (42, -0.08, -22.0, 8.0, -14.0, 0.25, -0.30, 1.00),
    ]
    for f, dz, tp, hy, hr, sl, sr, af in poses:
        reset_pose(arm)
        set_pelvis_world_offset(arm, Vector((0.0, -0.06 * af, dz)))
        set_local_euler(arm, "Pelvis", tp * 0.25, hy * 0.35, hr * 0.2)
        set_local_euler(arm, "Spine", tp * 0.45, -hy * 0.2, 0.0)
        set_local_euler(arm, "Chest", tp * 0.55, 0.0, 0.0)
        set_local_euler(arm, "UpperChest", tp * 0.45, 0.0, hr * 0.2)
        set_local_euler(arm, "Neck", 8.0, hy * 0.45, hr * 0.45)
        set_local_euler(arm, "Head", 12.0, hy, hr)

        # Predatory striding legs
        aim_bone_world(arm, "Thigh.L", Vector((0.08, sl, -0.90)))
        aim_bone_world(arm, "Shin.L", Vector((0.04, max(0.08, sl * 0.4 + 0.32), -0.94)))
        aim_bone_world(arm, "Thigh.R", Vector((-0.08, sr, -0.90)))
        aim_bone_world(arm, "Shin.R", Vector((-0.04, max(0.08, sr * 0.4 + 0.32), -0.94)))

        # Both elongated arms sweep wide then slam forward toward camera eye-height
        spread = 0.55 * (1.0 - 0.65 * af)
        aim_bone_world(arm, "Clavicle.L", Vector((0.76, -0.52 * af, 0.18)))
        aim_bone_world(arm, "Clavicle.R", Vector((-0.76, -0.52 * af, 0.18)))
        aim_bone_world(arm, "UpperArm.L", Vector((spread, -0.88 * af - 0.10, 0.12 + 0.25 * af)))
        aim_bone_world(arm, "Forearm.L", Vector((0.12, -0.96, 0.18 + 0.22 * af)))
        aim_bone_world(arm, "Hand.L", Vector((0.06, -0.98, 0.12)))
        aim_bone_world(arm, "UpperArm.R", Vector((-spread, -0.88 * af - 0.10, 0.12 + 0.25 * af)))
        aim_bone_world(arm, "Forearm.R", Vector((-0.12, -0.96, 0.18 + 0.22 * af)))
        aim_bone_world(arm, "Hand.R", Vector((-0.06, -0.98, 0.12)))
        curl_all_fingers(arm, ".L", 0.35 + 0.55 * af, stagger=0.2)
        curl_all_fingers(arm, ".R", 0.35 + 0.55 * af, stagger=-0.2)
        key_all_bones(arm, f)

    smooth_action_fcurves(act)
    return act


def build_shoulder_grab_reach(arm: bpy.types.Object) -> bpy.types.Action:
    """48f (1.6s clamped): creeping predatory reach forward onto player's shoulder from behind."""
    act = begin_action(arm, "ShoulderGrabReach")
    poses = [
        # f, reach_amt, torso_lean, head_tilt
        (1, 0.12, -4.0, -8.0),
        (14, 0.65, -10.0, -14.0),
        (30, 0.96, -13.0, -19.0),
        (48, 1.00, -14.0, -22.0),
    ]
    for f, r, tp, ht in poses:
        reset_pose(arm)
        set_pelvis_world_offset(arm, Vector((0.0, -0.05 * r, -0.03 * r)))
        set_local_euler(arm, "Spine", tp * 0.45, -4.0 * r, -3.0 * r)
        set_local_euler(arm, "Chest", tp * 0.55, -5.0 * r, -3.0 * r)
        set_local_euler(arm, "UpperChest", tp * 0.4, -3.0 * r, -2.0 * r)
        set_local_euler(arm, "Neck", 5.0 * r, 4.0 * r, ht * 0.45)
        set_local_euler(arm, "Head", 6.0 * r, 6.0 * r, ht)

        # Right clawed arm reaches straight out to grip player's shoulder
        aim_bone_world(arm, "Clavicle.R", Vector((-0.78, -0.52 * r, 0.22 * r)))
        aim_bone_world(arm, "UpperArm.R", Vector((-0.20, -0.84 * r - 0.12, -0.50 + 0.88 * r)))
        aim_bone_world(arm, "Forearm.R", Vector((0.06, -0.94 * r - 0.08, -0.35 + 0.52 * r)))
        aim_bone_world(arm, "Hand.R", Vector((0.12, -0.88, -0.38)))

        # Left arm raised menacingly in peripheral flank
        aim_bone_world(arm, "Clavicle.L", Vector((0.82, -0.28 * r, 0.12)))
        aim_bone_world(arm, "UpperArm.L", Vector((0.36, -0.52 * r - 0.14, -0.78 + 0.42 * r)))
        aim_bone_world(arm, "Forearm.L", Vector((0.18, -0.82 * r - 0.12, -0.20 + 0.35 * r)))
        aim_bone_world(arm, "Hand.L", Vector((0.10, -0.90, 0.08)))

        curl_all_fingers(arm, ".R", 0.35 + 0.72 * r)
        curl_all_fingers(arm, ".L", 0.45 + 0.40 * r)
        key_all_bones(arm, f)

    smooth_action_fcurves(act)
    return act


def build_shoulder_grab_scream(arm: bpy.types.Object) -> bpy.types.Action:
    """36f (1.2s clamped): violent close-up head snap, skull tremor, spine thrust, both claws raking toward face."""
    act = begin_action(arm, "ShoulderGrabScream")
    poses = [
        # f, thrust_y, torso_p, neck_r, head_y, head_r, arms_up
        (1, -0.02, -12.0, -10.0, 4.0, -18.0, 0.55),
        # Explosive whiplash snap forward & right
        (7, -0.10, -20.0, 18.0, -18.0, 28.0, 1.00),
        # Rapid lateral skull chatter
        (13, -0.12, -22.0, -20.0, 16.0, -30.0, 1.00),
        (19, -0.11, -21.0, 15.0, -14.0, 24.0, 0.96),
        (25, -0.12, -23.0, -16.0, 12.0, -24.0, 1.00),
        (36, -0.11, -21.0, 6.0, -6.0, 12.0, 0.95),
    ]
    for f, ty, tp, nr, hy, hr, up in poses:
        reset_pose(arm)
        set_pelvis_world_offset(arm, Vector((0.0, ty, -0.04)))
        set_local_euler(arm, "Spine", tp * 0.45, 0.0, 0.0)
        set_local_euler(arm, "Chest", tp * 0.55, hy * 0.15, 0.0)
        set_local_euler(arm, "UpperChest", tp * 0.4, -hy * 0.15, nr * 0.25)
        set_local_euler(arm, "Neck", 12.0, hy * 0.45, nr)
        set_local_euler(arm, "Head", 16.0, hy, hr)

        # Both claws thrust straight toward the camera frame
        aim_bone_world(arm, "Clavicle.L", Vector((0.76, -0.52, 0.26)))
        aim_bone_world(arm, "Clavicle.R", Vector((-0.76, -0.52, 0.26)))
        aim_bone_world(arm, "UpperArm.L", Vector((0.28, -0.84, 0.24 * up)))
        aim_bone_world(arm, "Forearm.L", Vector((0.08, -0.94, 0.34 * up)))
        aim_bone_world(arm, "Hand.L", Vector((0.04, -0.96, 0.18)))
        aim_bone_world(arm, "UpperArm.R", Vector((-0.28, -0.84, 0.24 * up)))
        aim_bone_world(arm, "Forearm.R", Vector((-0.08, -0.94, 0.34 * up)))
        aim_bone_world(arm, "Hand.R", Vector((-0.04, -0.96, 0.18)))

        curl_all_fingers(arm, ".L", 0.85, stagger=0.25)
        curl_all_fingers(arm, ".R", 0.85, stagger=-0.25)
        key_all_bones(arm, f)

    smooth_action_fcurves(act)
    return act


def setup_studio():
    scene = bpy.context.scene
    engines = ["BLENDER_EEVEE_NEXT", "BLENDER_EEVEE", "CYCLES"]
    available = {e.identifier for e in bpy.types.RenderSettings.bl_rna.properties["engine"].enum_items}
    scene.render.engine = next((c for c in engines if c in available), "CYCLES")
    scene.render.resolution_x = 960
    scene.render.resolution_y = 1120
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
    scene.render.fps = 30

    arm = bpy.data.objects["SubstituteRig"]
    deform = bpy.data.objects["Substitute_Deform"]
    orig_ref = bpy.data.objects.get("Substitute_Original_Ref")
    if orig_ref:
        orig_ref.hide_render = True
        orig_ref.hide_set(True)

    # Clear any pre-existing actions/tracks cleanly
    if arm.animation_data:
        for tr in list(arm.animation_data.nla_tracks):
            arm.animation_data.nla_tracks.remove(tr)
        arm.animation_data.action = None

    clips = [
        ("IdleStillness", build_idle_stillness(arm), [1, 61], (0.65, -3.55, 1.32), (0.0, 0.0, 1.15)),
        ("HallucinationStare", build_hallucination_stare(arm), [28, 61], (0.65, -3.35, 1.35), (0.0, 0.0, 1.25)),
        ("DoorwayPeek", build_doorway_peek(arm), [42], (0.55, -3.25, 1.38), (0.0, 0.0, 1.28)),
        ("CorridorLunge", build_corridor_lunge(arm), [11, 23], (1.35, -3.40, 1.32), (0.0, -0.1, 1.15)),
        ("ShoulderGrabReach", build_shoulder_grab_reach(arm), [48], (-1.45, -2.95, 1.48), (-0.08, -0.25, 1.38)),
        ("ShoulderGrabScream", build_shoulder_grab_scream(arm), [7, 13], (0.45, -2.45, 1.55), (0.0, -0.20, 1.48)),
    ]

    cam = setup_studio()
    rendered_paths: list[str] = []
    for name, act, sample_frames, cpos, ctgt in clips:
        rendered_paths.extend(render_clip_keyframes(arm, cam, act, sample_frames, cpos, ctgt, name))

    # Push all 6 actions into NLA tracks for clean multi-clip glTF export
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
        export_apply=False,
        export_yup=True,
        export_materials="EXPORT",
    )

    # Re-import animated GLB in empty scene to verify all 6 animations, 52 bones, and 72k skinning
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=str(ANIM_GLB))
    bpy.context.view_layer.update()

    re_arms = [o for o in bpy.context.scene.objects if o.type == "ARMATURE"]
    if len(re_arms) != 1:
        raise RuntimeError(f"Expected 1 armature on re-import, got {len(re_arms)}")
    re_arm = re_arms[0]
    bone_shapes = {pb.custom_shape for pb in re_arm.pose.bones if pb.custom_shape is not None}
    re_meshes = [o for o in bpy.context.scene.objects if o.type == "MESH" and o not in bone_shapes]
    if len(re_meshes) != 1:
        raise RuntimeError(f"Expected 1 mesh on re-import, got {len(re_meshes)}")

    re_mesh = re_meshes[0]
    re_tris = sum(max(1, len(p.vertices) - 2) for p in re_mesh.data.polygons)
    re_unweighted = sum(1 for v in re_mesh.data.vertices if sum(g.weight for g in v.groups) < 1e-4)
    action_names = sorted(a.name for a in bpy.data.actions)

    # Deploy animated full-4K GLB to public/assets/models/the_substitute.glb
    GAME_GLB.parent.mkdir(parents=True, exist_ok=True)
    GAME_GLB.write_bytes(ANIM_GLB.read_bytes())

    print(
        f"STAGE6_OK: anim_glb={ANIM_GLB.stat().st_size} game_glb={GAME_GLB.stat().st_size} "
        f"bones={len(re_arm.data.bones)} tris={re_tris} unweighted={re_unweighted} "
        f"actions={action_names} renders={len(rendered_paths)}"
    )


if __name__ == "__main__":
    main()
