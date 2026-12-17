"""Stage 4: Non-destructive temporary deformation test poses & studio previews."""
import math
from pathlib import Path

import bpy
from mathutils import Euler, Matrix, Quaternion, Vector

PROJECT_DIR = Path(__file__).resolve().parent
STAGE3_BLEND = PROJECT_DIR / "substitute_stage3_rigged.blend"
RENDER_DIR = PROJECT_DIR / "renders" / "stage4_poses"


def reset_pose(arm_obj: bpy.types.Object) -> None:
    for pb in arm_obj.pose.bones:
        pb.rotation_mode = "XYZ"
        pb.rotation_euler = (0.0, 0.0, 0.0)
        pb.location = (0.0, 0.0, 0.0)
        pb.scale = (1.0, 1.0, 1.0)
    bpy.context.view_layer.update()


def aim_bone_world(arm_obj: bpy.types.Object, bone_name: str, target_world_dir: Vector, roll_deg: float = 0.0) -> None:
    """Rotate a single PoseBone (in world space, respecting parent pose) so its bone Y-axis aligns with `target_world_dir`."""
    bpy.context.view_layer.update()
    pb = arm_obj.pose.bones.get(bone_name)
    if not pb:
        return
    # Current bone world rotation matrix (3x3)
    bone_w_mat = (arm_obj.matrix_world @ pb.matrix).to_3x3()
    cur_y = (bone_w_mat @ Vector((0.0, 1.0, 0.0))).normalized()
    des_y = target_world_dir.normalized()
    delta_q = cur_y.rotation_difference(des_y)
    if abs(roll_deg) > 1e-4:
        delta_q = Quaternion(des_y, math.radians(roll_deg)) @ delta_q

    new_w_rot = delta_q.to_matrix() @ bone_w_mat
    # Convert world rotation back to pose bone local rotation_euler
    if pb.parent:
        parent_w = (arm_obj.matrix_world @ pb.parent.matrix).to_3x3()
        rest_rel = (pb.parent.bone.matrix_local.to_3x3().inverted() @ pb.bone.matrix_local.to_3x3())
        local_mat = (parent_w @ rest_rel).inverted() @ new_w_rot
    else:
        rest_w = arm_obj.matrix_world.to_3x3() @ pb.bone.matrix_local.to_3x3()
        local_mat = rest_w.inverted() @ new_w_rot

    pb.rotation_mode = "XYZ"
    pb.rotation_euler = local_mat.to_euler("XYZ")
    bpy.context.view_layer.update()


def curl_finger_chain(arm_obj: bpy.types.Object, fname: str, suffix: str, angles_deg: tuple[float, float, float], side: float) -> None:
    """Curl a 3-bone finger chain cleanly inward toward its palm/knuckle plane."""
    bpy.context.view_layer.update()
    hand = arm_obj.pose.bones.get(f"Hand{suffix}")
    mid_base = arm_obj.pose.bones.get(f"Middle_01{suffix}")
    thumb_base = arm_obj.pose.bones.get(f"Thumb_01{suffix}")
    ring_base = arm_obj.pose.bones.get(f"Ring_01{suffix}")

    if hand and mid_base and thumb_base:
        h_mat = (arm_obj.matrix_world @ hand.matrix).to_3x3()
        # Palm faces toward body center along Hand's anatomical inner face
        palm_center = arm_obj.matrix_world @ ((hand.head + hand.tail) * 0.5)
        knuckle_pt = arm_obj.matrix_world @ (mid_base.head)
        ring_pt = arm_obj.matrix_world @ (ring_base.head if ring_base else mid_base.head)
        thumb_pt = arm_obj.matrix_world @ (thumb_base.head)
        # Palm inward normal computed dynamically from posed hand plane (always curls toward palm regardless of hand orientation!)
        v_fwd = (knuckle_pt - (arm_obj.matrix_world @ hand.head)).normalized()
        v_lat = (thumb_pt - ring_pt).normalized()
        # Right hand (-X): v_fwd × v_lat points into palm; Left hand (+X): v_lat × v_fwd points into palm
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


def setup_pose_studio():
    scene = bpy.context.scene
    engines = ["BLENDER_EEVEE_NEXT", "BLENDER_EEVEE", "CYCLES"]
    available = {e.identifier for e in bpy.types.RenderSettings.bl_rna.properties["engine"].enum_items}
    scene.render.engine = next((c for c in engines if c in available), "CYCLES")
    scene.render.resolution_x = 1200
    scene.render.resolution_y = 1200
    scene.render.image_settings.file_format = "PNG"

    world = bpy.data.worlds.new("PoseWorld")
    scene.world = world
    bg = world.node_tree.nodes.get("Background") if world.node_tree else None
    if bg:
        bg.inputs[0].default_value = (0.075, 0.08, 0.09, 1.0)
        bg.inputs[1].default_value = 0.75

    def add_area(name, loc, tgt, energy, color):
        ld = bpy.data.lights.new(name, "AREA")
        ld.energy = energy
        ld.color = color
        ld.size = 2.6
        lo = bpy.data.objects.new(name, ld)
        lo.location = Vector(loc)
        lo.rotation_euler = (Vector(tgt) - Vector(loc)).normalized().to_track_quat("-Z", "Y").to_euler()
        scene.collection.objects.link(lo)

    add_area("Key", (1.8, -3.8, 2.7), (0, 0, 1.1), 220.0, (1.0, 0.96, 0.92))
    add_area("Fill", (-2.0, -3.2, 1.9), (0, 0, 1.1), 115.0, (0.78, 0.86, 1.0))
    add_area("Rim", (0.0, 3.6, 2.8), (0, 0, 1.2), 185.0, (0.90, 0.95, 1.0))

    cam_d = bpy.data.cameras.new("PoseCam")
    cam_d.clip_start = 0.01
    cam = bpy.data.objects.new("PoseCam", cam_d)
    scene.collection.objects.link(cam)
    scene.camera = cam
    return cam


def shoot(cam, fname: str, pos: tuple, tgt: tuple, lens: float = 50.0) -> str:
    cam.location = Vector(pos)
    cam.data.lens = lens
    cam.rotation_euler = (Vector(tgt) - Vector(pos)).normalized().to_track_quat("-Z", "Y").to_euler()
    out = RENDER_DIR / fname
    bpy.context.scene.render.filepath = str(out)
    bpy.ops.render.render(write_still=True)
    return str(out)


def main() -> None:
    RENDER_DIR.mkdir(parents=True, exist_ok=True)
    bpy.ops.wm.open_mainfile(filepath=str(STAGE3_BLEND))
    arm = bpy.data.objects["SubstituteRig"]
    cam = setup_pose_studio()

    rendered = []

    # 1. Arms raised overhead (+ clavicles elevated)
    reset_pose(arm)
    aim_bone_world(arm, "Clavicle.L", Vector((0.88, 0.0, 0.42)))
    aim_bone_world(arm, "Clavicle.R", Vector((-0.88, 0.0, 0.42)))
    aim_bone_world(arm, "UpperArm.L", Vector((0.28, -0.08, 0.95)))
    aim_bone_world(arm, "Forearm.L", Vector((0.12, -0.10, 0.98)))
    aim_bone_world(arm, "UpperArm.R", Vector((-0.28, -0.08, 0.95)))
    aim_bone_world(arm, "Forearm.R", Vector((-0.12, -0.10, 0.98)))
    rendered.append(shoot(cam, "01_arms_raised.png", (0.55, -3.5, 1.35), (0.0, 0.0, 1.30), 42.0))

    # 2. Arms crossed across chest
    reset_pose(arm)
    aim_bone_world(arm, "UpperArm.L", Vector((0.22, -0.62, -0.75)))
    aim_bone_world(arm, "Forearm.L", Vector((-0.92, -0.35, 0.16)))
    aim_bone_world(arm, "UpperArm.R", Vector((-0.22, -0.74, -0.63)))
    aim_bone_world(arm, "Forearm.R", Vector((0.92, -0.38, 0.18)))
    rendered.append(shoot(cam, "02_arms_crossed.png", (0.45, -2.5, 1.42), (0.0, -0.06, 1.32), 48.0))

    # 3a. Head rotated Left (+Z yaw)
    reset_pose(arm)
    arm.pose.bones["Neck"].rotation_euler = (0.0, math.radians(18), 0.0)
    arm.pose.bones["Head"].rotation_euler = (0.0, math.radians(42), 0.0)
    bpy.context.view_layer.update()
    rendered.append(shoot(cam, "03a_head_left.png", (0.38, -1.15, 1.86), (0.0, 0.0, 1.82), 58.0))

    # 3b. Head rotated Right (-Z yaw)
    reset_pose(arm)
    arm.pose.bones["Neck"].rotation_euler = (0.0, math.radians(-18), 0.0)
    arm.pose.bones["Head"].rotation_euler = (0.0, math.radians(-42), 0.0)
    bpy.context.view_layer.update()
    rendered.append(shoot(cam, "03b_head_right.png", (-0.38, -1.15, 1.86), (0.0, 0.0, 1.82), 58.0))

    # 4. Head tilted sideways (+ side roll)
    reset_pose(arm)
    arm.pose.bones["Neck"].rotation_euler = (math.radians(8), 0.0, math.radians(-15))
    arm.pose.bones["Head"].rotation_euler = (math.radians(10), 0.0, math.radians(-26))
    bpy.context.view_layer.update()
    rendered.append(shoot(cam, "04_head_tilted.png", (0.25, -1.15, 1.86), (0.0, 0.0, 1.82), 58.0))

    # 5. Elbows bent (~105 deg flexion)
    reset_pose(arm)
    aim_bone_world(arm, "UpperArm.L", Vector((0.36, -0.15, -0.92)))
    aim_bone_world(arm, "Forearm.L", Vector((0.05, -0.94, 0.34)))
    aim_bone_world(arm, "UpperArm.R", Vector((-0.36, -0.15, -0.92)))
    aim_bone_world(arm, "Forearm.R", Vector((-0.05, -0.94, 0.34)))
    rendered.append(shoot(cam, "05_elbows_bent.png", (1.65, -2.55, 1.38), (0.0, -0.12, 1.25), 48.0))

    # 6. Fingers curled (right hand close-up showing separated 5-finger curl)
    reset_pose(arm)
    # Slight elbow bend bringing right palm clearly into front-3Q view
    aim_bone_world(arm, "UpperArm.R", Vector((-0.42, -0.22, -0.88)))
    aim_bone_world(arm, "Forearm.R", Vector((-0.08, -0.88, 0.46)))
    aim_bone_world(arm, "Hand.R", Vector((-0.02, -0.82, 0.57)), roll_deg=15.0)
    curl_finger_chain(arm, "Thumb", ".R", (32, 38, 30), -1.0)
    curl_finger_chain(arm, "Index", ".R", (45, 58, 42), -1.0)
    curl_finger_chain(arm, "Middle", ".R", (52, 66, 48), -1.0)
    curl_finger_chain(arm, "Ring", ".R", (56, 70, 50), -1.0)
    curl_finger_chain(arm, "Pinky", ".R", (60, 72, 52), -1.0)
    bpy.context.view_layer.update()
    hr = arm.matrix_world @ arm.pose.bones["Hand.R"].head
    rendered.append(shoot(cam, "06_fingers_curled.png", (hr.x + 0.34, hr.y - 0.52, hr.z + 0.16), (hr.x + 0.02, hr.y - 0.08, hr.z + 0.04), 56.0))

    # 7. One arm reaching forward (Left arm reaching toward viewer -Y)
    reset_pose(arm)
    aim_bone_world(arm, "Clavicle.L", Vector((0.82, -0.35, 0.12)))
    aim_bone_world(arm, "UpperArm.L", Vector((0.06, -0.96, 0.25)))
    aim_bone_world(arm, "Forearm.L", Vector((-0.04, -0.99, 0.14)))
    aim_bone_world(arm, "Hand.L", Vector((-0.05, -0.97, 0.20)))
    curl_finger_chain(arm, "Index", ".L", (22, 26, 18), +1.0)
    curl_finger_chain(arm, "Middle", ".L", (25, 30, 20), +1.0)
    curl_finger_chain(arm, "Ring", ".L", (28, 32, 22), +1.0)
    curl_finger_chain(arm, "Pinky", ".L", (30, 34, 24), +1.0)
    rendered.append(shoot(cam, "07_arm_reaching_forward.png", (1.45, -2.55, 1.48), (0.05, -0.35, 1.42), 46.0))

    # 8. One arm reaching toward a target shoulder (Right arm lifted & curled to grab player's left shoulder)
    reset_pose(arm)
    aim_bone_world(arm, "Clavicle.R", Vector((-0.82, -0.45, 0.18)))
    aim_bone_world(arm, "UpperArm.R", Vector((-0.18, -0.88, 0.44)))
    aim_bone_world(arm, "Forearm.R", Vector((0.08, -0.98, 0.18)))
    aim_bone_world(arm, "Hand.R", Vector((0.12, -0.90, -0.42)))
    curl_finger_chain(arm, "Thumb", ".R", (28, 32, 24), -1.0)
    curl_finger_chain(arm, "Index", ".R", (38, 45, 32), -1.0)
    curl_finger_chain(arm, "Middle", ".R", (42, 48, 35), -1.0)
    curl_finger_chain(arm, "Ring", ".R", (44, 50, 36), -1.0)
    curl_finger_chain(arm, "Pinky", ".R", (46, 52, 38), -1.0)
    rendered.append(shoot(cam, "08_arm_reaching_shoulder.png", (-1.55, -2.45, 1.56), (-0.12, -0.35, 1.46), 46.0))

    print(f"STAGE4_OK: rendered {len(rendered)} pose previews")


if __name__ == "__main__":
    main()
