"""Stage 3: Build a full 52-bone humanoid armature with individual fingers, run ARMATURE_AUTO, refine weights, and render bone placement checks."""
import json
import math
from collections import deque
from pathlib import Path

import bpy
import bmesh
from mathutils import Matrix, Vector

PROJECT_DIR = Path(__file__).resolve().parent
STAGE2_BLEND = PROJECT_DIR / "substitute_stage2_optimized.blend"
STAGE3_BLEND = PROJECT_DIR / "substitute_stage3_rigged.blend"
RENDER_DIR = PROJECT_DIR / "renders" / "stage3_rig"
METRICS_JSON = PROJECT_DIR / "stage3_metrics.json"


def select_only(objs) -> None:
    bpy.ops.object.select_all(action="DESELECT")
    for o in objs:
        o.select_set(True)
    if objs:
        bpy.context.view_layer.objects.active = objs[0]


def align_bone_bend_x(eb: bpy.types.EditBone, desired_bend_x: Vector) -> None:
    """Align EditBone roll so local +X points as closely as possible along `desired_bend_x`."""
    y_axis = (eb.tail - eb.head).normalized()
    # Local X = Y_bone × Z_bone => Z_bone = X_desired × Y_bone
    z_axis = desired_bend_x.cross(y_axis)
    if z_axis.length < 1e-5:
        z_axis = Vector((0.0, 1.0, 0.0))
    eb.align_roll(z_axis.normalized())


def avg_pts(pts, fallback: Vector) -> Vector:
    if not pts:
        return fallback.copy()
    acc = Vector((0.0, 0.0, 0.0))
    for p in pts:
        acc += p
    return acc / len(pts)


def probe_torso_and_spine(verts: list[Vector], h: float) -> dict:
    def slice_center(z_lo: float, z_hi: float, max_ax: float = 0.22) -> Vector:
        pts = [v for v in verts if z_lo <= v.z <= z_hi and abs(v.x) <= max_ax]
        return avg_pts(pts, Vector((0.0, 0.0, (z_lo + z_hi) * 0.5)))

    pelvis_head = slice_center(0.46 * h, 0.50 * h, 0.16)
    pelvis_head.x = 0.0
    spine_base = slice_center(0.52 * h, 0.56 * h, 0.15)
    spine_base.x = 0.0
    chest_base = slice_center(0.60 * h, 0.64 * h, 0.16)
    chest_base.x = 0.0
    upper_chest_base = slice_center(0.68 * h, 0.72 * h, 0.18)
    upper_chest_base.x = 0.0
    neck_base = slice_center(0.76 * h, 0.79 * h, 0.12)
    neck_base.x = 0.0
    head_base = slice_center(0.82 * h, 0.85 * h, 0.10)
    head_base.x = 0.0
    head_top = slice_center(0.95 * h, 0.995 * h, 0.12)
    head_top.x = 0.0
    head_top.y = head_base.y

    return {
        "pelvis_head": pelvis_head,
        "spine_base": spine_base,
        "chest_base": chest_base,
        "upper_chest_base": upper_chest_base,
        "neck_base": neck_base,
        "head_base": head_base,
        "head_top": head_top,
    }


def probe_leg(verts: list[Vector], h: float, side: float) -> dict:
    """side = +1 for Left (+X), -1 for Right (-X)."""
    def leg_center(z_lo: float, z_hi: float) -> Vector:
        pts = [v for v in verts if z_lo <= v.z <= z_hi and v.x * side > 0.025 and abs(v.x) < 0.25]
        return avg_pts(pts, Vector((side * 0.11, 0.0, (z_lo + z_hi) * 0.5)))

    hip = leg_center(0.45 * h, 0.49 * h)
    knee = leg_center(0.24 * h, 0.28 * h)
    ankle = leg_center(0.045 * h, 0.075 * h)

    foot_pts = [v for v in verts if v.z <= 0.048 * h and v.x * side > 0.02]
    if foot_pts:
        front_y = min(v.y for v in foot_pts)
        heel_y = max(v.y for v in foot_pts)
        ball_y = heel_y + (front_y - heel_y) * 0.68
        ball_pts = [v for v in foot_pts if abs(v.y - ball_y) < 0.035]
        ball = avg_pts(ball_pts, Vector((ankle.x, ball_y, 0.020 * h)))
        ball.z = 0.016 * h
        toe_pts = [v for v in foot_pts if v.y < front_y + 0.03]
        toe_tip = avg_pts(toe_pts, Vector((ball.x, front_y, 0.014 * h)))
        toe_tip.z = 0.013 * h
    else:
        ball = Vector((ankle.x, -0.14, 0.016 * h))
        toe_tip = Vector((ankle.x, -0.22, 0.013 * h))

    return {"hip": hip, "knee": knee, "ankle": ankle, "ball": ball, "toe_tip": toe_tip}


def probe_arm_and_fingers(bm: bmesh.types.BMesh, h: float, side: float) -> dict:
    """Detect shoulder, elbow, wrist, palm center, and isolate all 5 individual fingers cleanly."""
    verts = [v.co.copy() for v in bm.verts]
    sh_pts = [v for v in verts if 0.72 * h <= v.z <= 0.78 * h and 0.17 <= v.x * side <= 0.26]
    shoulder = avg_pts(sh_pts, Vector((side * 0.21, 0.01, 0.75 * h)))

    # Hand + wrist region: outside X = 0.42..0.80
    arm_verts = [v for v in verts if v.x * side > 0.22 and 0.26 * h <= v.z <= 0.78 * h]
    # Axis from shoulder toward outer hand mass centroid (around middle finger)
    outer_pts = sorted(arm_verts, key=lambda p: p.x * side, reverse=True)
    palm_guess = avg_pts(outer_pts[: max(20, len(outer_pts) // 8)], Vector((side * 0.72, -0.02, 0.39 * h)))
    arm_dir = (palm_guess - shoulder).normalized()
    arm_len = (palm_guess - shoulder).length

    # Sweep slabs along arm_dir to find narrowest wrist radius before palm flare
    best_wrist = shoulder + arm_dir * (arm_len * 0.72)
    min_girth = 1e9
    for step in range(52, 82):
        t_dist = arm_len * (step / 100.0)
        slab = [p for p in arm_verts if abs((p - shoulder).dot(arm_dir) - t_dist) < 0.016]
        if len(slab) < 12:
            continue
        c = avg_pts(slab, best_wrist)
        radial_sq = sum((p - c).length_squared for p in slab) / len(slab)
        if radial_sq < min_girth:
            min_girth = radial_sq
            best_wrist = c

    wrist = best_wrist
    wrist_t = (wrist - shoulder).dot(arm_dir)

    # Elbow sits midway along forearm-upperarm slightly biased by mid-arm centroid
    elbow_t = wrist_t * 0.48
    elbow_slab = [p for p in arm_verts if abs((p - shoulder).dot(arm_dir) - elbow_t) < 0.03]
    elbow = avg_pts(elbow_slab, shoulder + arm_dir * elbow_t)

    # Palm center (~7cm past wrist along arm_dir, weighted by hand core vertices)
    palm_slab = [p for p in arm_verts if 0.045 <= (p - shoulder).dot(arm_dir) - wrist_t <= 0.115]
    hand_tip = avg_pts(palm_slab, wrist + arm_dir * 0.095)

    # Isolate 5 finger tubes via connected components beyond a finger webbing cut plane:
    # Thumb branches off proximally & anteriorly; 4 main fingers hang lower below palm knuckles.
    bm.verts.ensure_lookup_table()
    # Try progressive cut thresholds to isolate 4 main fingers + 1 thumb cleanly
    wrist_dist_along = wrist.dot(arm_dir)

    def extract_clusters_above_cut(cut_fn) -> list[list[bmesh.types.BMVert]]:
        cand = {v.index for v in bm.verts if cut_fn(v.co)}
        visited = set()
        clusters = []
        for idx in cand:
            if idx in visited:
                continue
            q = deque([bm.verts[idx]])
            visited.add(idx)
            comp = []
            while q:
                vv = q.popleft()
                comp.append(vv)
                for e in vv.link_edges:
                    ov = e.other_vert(vv)
                    if ov.index in cand and ov.index not in visited:
                        visited.add(ov.index)
                        q.append(ov)
            if len(comp) >= 28:
                clusters.append(comp)
        clusters.sort(key=lambda c: len(c), reverse=True)
        return clusters

    # Search slightly varying palm cut depths along arm & -Z so we reliably isolate 5 finger tips
    # Note: thumb branches anteriorly (-Y) right after wrist; fingers branch below z_palm_cut!
    # Check both directional & Z-height split
    best_fingers = []
    # Separate thumb cleanly from 4 lower fingers by finding the 4 lower fingers below palm-knuckle Z
    # and the thumb in the anterior (-Y) proximal palm region.
    knuckle_z_best = None
    four_fingers = []
    for dz in range(-10, 12):
        z_cut = hand_tip.z - 0.035 + dz * 0.008
        cls = extract_clusters_above_cut(
            lambda p, zc=z_cut: p.x * side > wrist.x * side - 0.05 and p.z < zc and p.z > 0.25 * h
        )
        # Filter out thumb tip if it dips low, or keep top 4..5
        if len(cls) == 4:
            knuckle_z_best = z_cut
            four_fingers = cls
            break
        elif len(cls) == 5:
            # Check if one of the 5 is the thumb (significantly more anterior -Y and higher Z base)
            cls_sorted_y = sorted(cls, key=lambda c: sum(v.co.y for v in c) / len(c))
            # Inspect tip Z; thumb tip is higher in Z than index/middle/ring/pinky tips
            cls_by_top_z = sorted(cls, key=lambda c: max(v.co.z for v in c), reverse=True)
            if max(v.co.z for v in cls_by_top_z[0]) > max(v.co.z for v in cls_by_top_z[1]) + 0.03:
                best_fingers = cls
                break
            four_fingers = cls[:4]
            knuckle_z_best = z_cut

    # Locate Thumb separately (anterior -Y jut past wrist, above 4 fingers)
    thumb_cluster = []
    if len(best_fingers) == 5:
        all_five = best_fingers
        thumb_cluster = max(all_five, key=lambda c: max(v.co.z for v in c))
        four_fingers = [c for c in all_five if c is not thumb_cluster]
    else:
        for dy_off in range(-6, 8):
            y_cut = wrist.y - 0.075 + dy_off * 0.006
            t_cls = extract_clusters_above_cut(
                lambda p, yc=y_cut: p.x * side > wrist.x * side - 0.04 and p.y < yc and p.z > hand_tip.z - 0.03
            )
            if t_cls:
                thumb_cluster = t_cls[0]
                break

    def build_finger_chain(cluster: list[bmesh.types.BMVert], is_thumb: bool) -> dict:
        pts = [v.co.copy() for v in cluster]
        c_center = avg_pts(pts, hand_tip)
        if is_thumb:
            # Base closest to wrist, tip furthest toward (-Y, -Z)
            pts_sorted = sorted(pts, key=lambda p: (p - wrist).length_squared)
            n = len(pts_sorted)
            p_base = avg_pts(pts_sorted[: max(6, n // 8)], c_center)
            # Seat Thumb_01 deeply inside thenar/thumb web so opposition bends cleanly without pinching
            p0 = p_base.lerp(wrist.lerp(hand_tip, 0.42), 0.52)
            p3 = avg_pts(pts_sorted[-max(5, n // 12) :], c_center)
            axis = (p3 - p0).normalized()
        else:
            # Vertical-ish finger: top vertex band is knuckle base, bottom vertex band is claw tip
            pts_sorted = sorted(pts, key=lambda p: p.z, reverse=True)
            n = len(pts_sorted)
            p_top = avg_pts(pts_sorted[: max(6, n // 9)], c_center)
            # Pull knuckle MCP slightly up into the palm border for clean fist curl
            p0 = p_top + Vector((0.0, 0.0, 0.018))
            p3 = avg_pts(pts_sorted[-max(5, n // 12) :], c_center)
            axis = (p3 - p0).normalized()

        f_len = max(0.04, (p3 - p0).dot(axis))
        # Slice centerline along axis at ~38% (PIP) and ~72% (DIP)
        def slice_at(frac: float) -> Vector:
            target_d = f_len * frac
            slab = [p for p in pts if abs((p - p0).dot(axis) - target_d) < f_len * 0.14]
            return avg_pts(slab, p0 + axis * target_d)

        p1 = slice_at(0.38)
        p2 = slice_at(0.70)
        return {
            "p0": p0,
            "p1": p1,
            "p2": p2,
            "p3": p3,
            "vert_indices": [v.index for v in cluster],
        }

    # Sort 4 main fingers front-to-back (-Y Index -> Middle -> Ring -> +Y Pinky)
    four_fingers.sort(key=lambda c: sum(v.co.y for v in c) / len(c))
    names = ["Index", "Middle", "Ring", "Pinky"]
    finger_chains = {}
    if thumb_cluster:
        finger_chains["Thumb"] = build_finger_chain(thumb_cluster, True)
    for i, nm in enumerate(names):
        if i < len(four_fingers):
            finger_chains[nm] = build_finger_chain(four_fingers[i], False)

    return {
        "shoulder": shoulder,
        "elbow": elbow,
        "wrist": wrist,
        "hand_tip": hand_tip,
        "fingers": finger_chains,
    }


def create_armature(deform_obj: bpy.types.Object) -> tuple[bpy.types.Object, dict]:
    bm = bmesh.new()
    bm.from_mesh(deform_obj.data)
    bm.verts.ensure_lookup_table()
    verts = [v.co.copy() for v in bm.verts]
    h = max(p.z for p in verts) - min(p.z for p in verts)

    spine = probe_torso_and_spine(verts, h)
    leg_l = probe_leg(verts, h, +1.0)
    leg_r = probe_leg(verts, h, -1.0)
    arm_l = probe_arm_and_fingers(bm, h, +1.0)
    arm_r = probe_arm_and_fingers(bm, h, -1.0)
    bm.free()

    arm_data = bpy.data.armatures.new("SubstituteRigData")
    arm_data.display_type = "OCTAHEDRAL"
    arm_obj = bpy.data.objects.new("SubstituteRig", arm_data)
    rig_col = bpy.data.collections.get("02_Rig")
    if rig_col is None:
        rig_col = bpy.data.collections.new("02_Rig")
        bpy.context.scene.collection.children.link(rig_col)
    rig_col.objects.link(arm_obj)

    select_only([arm_obj])
    bpy.ops.object.mode_set(mode="EDIT")
    eb = arm_data.edit_bones

    def add_bone(name: str, head: Vector, tail: Vector, parent=None, connect=False, bend_x: Vector = Vector((1, 0, 0))):
        b = eb.new(name)
        b.head = head.copy()
        b.tail = tail.copy() if (tail - head).length > 1e-4 else head + Vector((0, 0, 0.04))
        if parent is not None:
            b.parent = parent
            b.use_connect = connect
        align_bone_bend_x(b, bend_x)
        return b

    # Spine & Head Chain
    pelvis = add_bone("Pelvis", spine["pelvis_head"], spine["spine_base"], None, False, Vector((1, 0, 0)))
    sp = add_bone("Spine", spine["spine_base"], spine["chest_base"], pelvis, True, Vector((1, 0, 0)))
    ch = add_bone("Chest", spine["chest_base"], spine["upper_chest_base"], sp, True, Vector((1, 0, 0)))
    uch = add_bone("UpperChest", spine["upper_chest_base"], spine["neck_base"], ch, True, Vector((1, 0, 0)))
    neck = add_bone("Neck", spine["neck_base"], spine["head_base"], uch, True, Vector((1, 0, 0)))
    add_bone("Head", spine["head_base"], spine["head_top"], neck, True, Vector((1, 0, 0)))

    # Arms, Hands & 5 Fingers per side
    for suffix, side, arm in [(".L", +1.0, arm_l), (".R", -1.0, arm_r)]:
        sternum = spine["upper_chest_base"].lerp(spine["neck_base"], 0.45) + Vector((side * 0.04, -0.02, 0.0))
        clav = add_bone(f"Clavicle{suffix}", sternum, arm["shoulder"], uch, False, Vector((0, -1, 0)))
        uarm = add_bone(f"UpperArm{suffix}", arm["shoulder"], arm["elbow"], clav, True, Vector((0, 0, -1)) if side > 0 else Vector((0, 0, 1)))
        # Bend axis for elbow flexion: elbow bends forward (-Y), so +X axis aligns horizontally along bone-cross-fwd
        arm_fwd = Vector((0, -1, 0))
        uarm_dir = (arm["elbow"] - arm["shoulder"]).normalized()
        elbow_x = (arm_fwd.cross(uarm_dir)).normalized() if side > 0 else (uarm_dir.cross(arm_fwd)).normalized()
        align_bone_bend_x(uarm, elbow_x)

        farm = add_bone(f"Forearm{suffix}", arm["elbow"], arm["wrist"], uarm, True, elbow_x)
        hand = add_bone(f"Hand{suffix}", arm["wrist"], arm["hand_tip"], farm, True, elbow_x)

        # Fingers: bend inward toward palm (+X on Right arm = -X global; on Left arm = -X global -> toward body center!)
        # For fingers hanging down (-Z), palm faces body center (x -> 0).
        # Curling fingers with positive local +X means X_desired points anteriorly (-Y) for vertical fingers,
        # and toward palm for thumb. Let's align cleanly:
        for fname in ("Thumb", "Index", "Middle", "Ring", "Pinky"):
            finfo = arm["fingers"].get(fname)
            if not finfo:
                continue
            pts = [finfo["p0"], finfo["p1"], finfo["p2"], finfo["p3"]]
            curl_x = Vector((0, -1, 0)) if fname != "Thumb" else Vector((side * 0.3, 0.85, 0.3)).normalized()
            if side < 0 and fname != "Thumb":
                curl_x = Vector((0, 1, 0))
            elif side > 0 and fname != "Thumb":
                curl_x = Vector((0, -1, 0))
            parent_b = hand
            for seg in range(3):
                bname = f"{fname}_0{seg+1}{suffix}"
                b = add_bone(bname, pts[seg], pts[seg + 1], parent_b, seg > 0, curl_x)
                parent_b = b

    # Legs & Feet
    for suffix, leg in [(".L", leg_l), (".R", leg_r)]:
        # Knee bends backward (+Y); Thigh/Shin forward lift is +X -> desired X axis = (+1, 0, 0)
        thigh = add_bone(f"Thigh{suffix}", leg["hip"], leg["knee"], pelvis, False, Vector((1, 0, 0)))
        shin = add_bone(f"Shin{suffix}", leg["knee"], leg["ankle"], thigh, True, Vector((1, 0, 0)))
        foot = add_bone(f"Foot{suffix}", leg["ankle"], leg["ball"], shin, True, Vector((1, 0, 0)))
        add_bone(f"Toe{suffix}", leg["ball"], leg["toe_tip"], foot, True, Vector((1, 0, 0)))

    bpy.ops.object.mode_set(mode="OBJECT")
    probe_summary = {
        "total_bones": len(arm_obj.data.bones),
        "bone_names": [b.name for b in arm_obj.data.bones],
        "left_fingers_detected": sorted(list(arm_l["fingers"].keys())),
        "right_fingers_detected": sorted(list(arm_r["fingers"].keys())),
        "left_finger_vert_counts": {k: len(v["vert_indices"]) for k, v in arm_l["fingers"].items()},
        "right_finger_vert_counts": {k: len(v["vert_indices"]) for k, v in arm_r["fingers"].items()},
        "arm_l": {k: [round(float(x), 4) for x in v] for k, v in arm_l.items() if k != "fingers"},
        "arm_r": {k: [round(float(x), 4) for x in v] for k, v in arm_r.items() if k != "fingers"},
    }
    return arm_obj, {"probe": probe_summary, "arm_l": arm_l, "arm_r": arm_r}


def dist_point_to_segment(p: Vector, a: Vector, b: Vector) -> float:
    ab = b - a
    len_sq = ab.length_squared
    if len_sq < 1e-8:
        return (p - a).length
    t = max(0.0, min(1.0, (p - a).dot(ab) / len_sq))
    proj = a + ab * t
    return (p - proj).length


def refine_skin_weights(deform_obj: bpy.types.Object, arm_obj: bpy.types.Object, probe_data: dict) -> dict:
    """Apply smooth joint transitions FIRST, then hard-isolate coat skirt, cross-side bleed, and finger clusters, then normalize."""
    # First gently smooth joint weight gradients from ARMATURE_AUTO
    select_only([deform_obj])
    bpy.ops.object.mode_set(mode="WEIGHT_PAINT")
    for bname in (
        "Pelvis", "Spine", "Chest", "UpperChest", "Neck",
        "Clavicle.L", "Clavicle.R", "UpperArm.L", "UpperArm.R",
        "Forearm.L", "Forearm.R", "Hand.L", "Hand.R",
        "Thumb_01.L", "Thumb_01.R", "Thigh.L", "Thigh.R",
    ):
        vg = deform_obj.vertex_groups.get(bname)
        if vg:
            deform_obj.vertex_groups.active = vg
            bpy.ops.object.vertex_group_smooth(group_select_mode="ACTIVE", factor=0.35, repeat=2, expand=0.0)
    bpy.ops.object.mode_set(mode="OBJECT")

    vgs = {vg.name: vg for vg in deform_obj.vertex_groups}
    mesh = deform_obj.data

    finger_owner: dict[int, tuple[str, str]] = {}
    for suffix, arm in [(".L", probe_data["arm_l"]), (".R", probe_data["arm_r"])]:
        for fname, finfo in arm["fingers"].items():
            for vi in finfo["vert_indices"]:
                finger_owner[vi] = (suffix, fname)

    side_bleed_zeroed = 0
    finger_bleed_zeroed = 0
    coat_arm_bleed_zeroed = 0
    hand_group_indices = {vg.index: vg.name for vg in deform_obj.vertex_groups}
    arm_prefixes = ("Clavicle", "UpperArm", "Forearm", "Hand", "Thumb_", "Index_", "Middle_", "Ring_", "Pinky_")

    sh_l, el_l, wr_l = probe_data["arm_l"]["shoulder"], probe_data["arm_l"]["elbow"], probe_data["arm_l"]["wrist"]
    sh_r, el_r, wr_r = probe_data["arm_r"]["shoulder"], probe_data["arm_r"]["elbow"], probe_data["arm_r"]["wrist"]

    # Snapshot vertex groups & accumulate batch mutations so C-array shifts never skip groups
    remove_batches: dict[str, list[int]] = {}
    add_batches: dict[str, dict[int, float]] = {}

    def queue_remove(gname: str, vidx: int) -> None:
        remove_batches.setdefault(gname, []).append(vidx)

    def queue_add(gname: str, vidx: int, weight: float) -> None:
        grp_map = add_batches.setdefault(gname, {})
        grp_map[vidx] = grp_map.get(vidx, 0.0) + weight

    for v in mesh.vertices:
        co = v.co
        snap = [(hand_group_indices.get(g.group, ""), float(g.weight)) for g in v.groups]
        removed_for_v: set[str] = set()

        # 1. Exact capsule-distance separation between coat skirt/torso and arms/hands/clavicles below shoulder crease
        in_coat_core = co.z < 1.38 and abs(co.x) < 0.235
        far_from_arms = False
        if co.z < 1.36 and abs(co.x) < 0.38:
            if co.x >= 0:
                d_arm = min(dist_point_to_segment(co, sh_l, el_l), dist_point_to_segment(co, el_l, wr_l))
            else:
                d_arm = min(dist_point_to_segment(co, sh_r, el_r), dist_point_to_segment(co, el_r, wr_r))
            if co.z < 1.16 or d_arm > 0.12:
                far_from_arms = True

        if in_coat_core or far_from_arms:
            removed_arm_w = 0.0
            for gname, w in snap:
                if gname.startswith(arm_prefixes) and w > 0:
                    removed_arm_w += w
                    queue_remove(gname, v.index)
                    removed_for_v.add(gname)
                    coat_arm_bleed_zeroed += 1
            if removed_arm_w > 0.001:
                target_spine = "Chest" if co.z > 1.18 else "Spine" if co.z > 1.00 else "Pelvis"
                if target_spine in vgs:
                    queue_add(target_spine, v.index, removed_arm_w)

        # 2. Cross-side bleed protection past 2.5cm centerline
        if co.x > 0.025:
            for gname, w in snap:
                if gname.endswith(".R") and w > 0 and gname not in removed_for_v:
                    queue_remove(gname, v.index)
                    removed_for_v.add(gname)
                    side_bleed_zeroed += 1
        elif co.x < -0.025:
            for gname, w in snap:
                if gname.endswith(".L") and w > 0 and gname not in removed_for_v:
                    queue_remove(gname, v.index)
                    removed_for_v.add(gname)
                    side_bleed_zeroed += 1

        # 3. Finger-to-finger isolation so curling one finger never pulls neighbors
        owner = finger_owner.get(v.index)
        if owner is not None:
            own_suffix, own_fname = owner
            allowed_prefixes = (f"{own_fname}_", f"Hand{own_suffix}", f"Forearm{own_suffix}")
            for gname, w in snap:
                if not any(gname.startswith(p) for p in allowed_prefixes) and gname not in removed_for_v:
                    queue_remove(gname, v.index)
                    removed_for_v.add(gname)
                    finger_bleed_zeroed += 1

    for gname, vidxs in remove_batches.items():
        if gname in vgs and vidxs:
            vgs[gname].remove(vidxs)
    for gname, pairs in add_batches.items():
        if gname in vgs:
            for vidx, w in pairs.items():
                vgs[gname].add([vidx], w, "ADD")

    mesh.update()

    # Smooth only Pelvis/Spine/Chest border gently so coat-to-pelvis re-anchoring blends seamlessly
    select_only([deform_obj])
    bpy.ops.object.mode_set(mode="WEIGHT_PAINT")
    for bname in ("Pelvis", "Spine", "Chest"):
        vg = deform_obj.vertex_groups.get(bname)
        if vg:
            deform_obj.vertex_groups.active = vg
            bpy.ops.object.vertex_group_smooth(group_select_mode="ACTIVE", factor=0.30, repeat=2, expand=0.0)

    bpy.ops.object.vertex_group_limit_total(group_select_mode="ALL", limit=4)
    bpy.ops.object.vertex_group_normalize_all(group_select_mode="ALL", lock_active=False)
    bpy.ops.object.mode_set(mode="OBJECT")

    remaining_coat_arm_bleed = sum(
        1
        for v in mesh.vertices
        if v.co.z < 1.16
        and abs(v.co.x) < 0.38
        and any(hand_group_indices.get(g.group, "").startswith(arm_prefixes) and g.weight > 0.001 for g in v.groups)
    )
    if remaining_coat_arm_bleed != 0:
        raise RuntimeError(f"Expected 0 remaining coat-skirt arm weights, found {remaining_coat_arm_bleed}")

    unweighted = sum(1 for v in mesh.vertices if sum(g.weight for g in v.groups) < 1e-4)
    max_influences = max((len(v.groups) for v in mesh.vertices), default=0)
    return {
        "coat_arm_bleed_zeroed": coat_arm_bleed_zeroed,
        "side_bleed_zeroed": side_bleed_zeroed,
        "finger_bleed_zeroed": finger_bleed_zeroed,
        "remaining_coat_arm_bleed": remaining_coat_arm_bleed,
        "unweighted_vertices": unweighted,
        "max_influences_per_vertex": max_influences,
    }


def render_bone_xray_checks(deform_obj: bpy.types.Object, arm_obj: bpy.types.Object) -> list:
    """Create temporary visible stick/joint proxy meshes overlaid on semi-translucent body so bone placement renders cleanly in EEVEE."""
    RENDER_DIR.mkdir(parents=True, exist_ok=True)
    scene = bpy.context.scene
    engines = ["BLENDER_EEVEE_NEXT", "BLENDER_EEVEE", "CYCLES"]
    available = {e.identifier for e in bpy.types.RenderSettings.bl_rna.properties["engine"].enum_items}
    scene.render.engine = next((c for c in engines if c in available), "CYCLES")
    scene.render.resolution_x = 1200
    scene.render.resolution_y = 1400
    scene.render.image_settings.file_format = "PNG"

    world = bpy.data.worlds.new("BoneWorld")
    scene.world = world
    bg = world.node_tree.nodes.get("Background") if world.node_tree else None
    if bg:
        bg.inputs[0].default_value = (0.07, 0.075, 0.085, 1.0)
        bg.inputs[1].default_value = 0.8

    # Make deform mesh semi-transparent dark ghost material temporarily for bone X-ray visual check
    saved_mats = list(deform_obj.data.materials)
    ghost_mat = bpy.data.materials.new("GhostXrayMat")
    nt = ghost_mat.node_tree
    bsdf = nt.nodes.get("Principled BSDF")
    if bsdf:
        bsdf.inputs["Base Color"].default_value = (0.35, 0.37, 0.40, 1.0)
        bsdf.inputs["Roughness"].default_value = 0.65
        bsdf.inputs["Alpha"].default_value = 0.35
    deform_obj.data.materials.clear()
    deform_obj.data.materials.append(ghost_mat)

    # Create temporary glowing cyan/orange stick bones & joint spheres
    bone_proxy_mat = bpy.data.materials.new("BoneOverlayMat")
    pb_bsdf = bone_proxy_mat.node_tree.nodes.get("Principled BSDF")
    if pb_bsdf:
        pb_bsdf.inputs["Base Color"].default_value = (0.15, 0.90, 1.0, 1.0)
        pb_bsdf.inputs["Emission Color"].default_value = (0.15, 0.85, 1.0, 1.0)
        pb_bsdf.inputs["Emission Strength"].default_value = 2.8

    joint_mat = bpy.data.materials.new("JointOverlayMat")
    jb_bsdf = joint_mat.node_tree.nodes.get("Principled BSDF")
    if jb_bsdf:
        jb_bsdf.inputs["Base Color"].default_value = (1.0, 0.35, 0.1, 1.0)
        jb_bsdf.inputs["Emission Color"].default_value = (1.0, 0.32, 0.1, 1.0)
        jb_bsdf.inputs["Emission Strength"].default_value = 3.2

    temp_objs = []
    for bone in arm_obj.data.bones:
        h_pt = arm_obj.matrix_world @ bone.head_local
        t_pt = arm_obj.matrix_world @ bone.tail_local
        vec = t_pt - h_pt
        blen = vec.length
        if blen < 1e-4:
            continue
        is_finger = any(bone.name.startswith(p) for p in ("Thumb", "Index", "Middle", "Ring", "Pinky"))
        rad = 0.0035 if is_finger else 0.009

        bpy.ops.mesh.primitive_cylinder_add(vertices=10, radius=rad, depth=blen, location=(h_pt + t_pt) * 0.5)
        cyl = bpy.context.active_object
        cyl.rotation_euler = vec.normalized().to_track_quat("Z", "Y").to_euler()
        cyl.data.materials.append(bone_proxy_mat)
        temp_objs.append(cyl)

        bpy.ops.mesh.primitive_uv_sphere_add(segments=10, ring_count=8, radius=rad * 1.45, location=h_pt)
        sph = bpy.context.active_object
        sph.data.materials.append(joint_mat)
        temp_objs.append(sph)

    # Studio lights
    def add_area(name, loc, tgt, energy):
        ld = bpy.data.lights.new(name, "AREA")
        ld.energy = energy
        ld.size = 2.6
        lo = bpy.data.objects.new(name, ld)
        lo.location = Vector(loc)
        lo.rotation_euler = (Vector(tgt) - Vector(loc)).normalized().to_track_quat("-Z", "Y").to_euler()
        scene.collection.objects.link(lo)
        temp_objs.append(lo)

    add_area("Key", (1.4, -3.5, 2.5), (0, 0, 1.05), 180.0)
    add_area("Fill", (-1.8, -3.0, 1.5), (0, 0, 1.05), 110.0)

    cam_d = bpy.data.cameras.new("BoneCam")
    cam_d.clip_start = 0.01
    cam = bpy.data.objects.new("BoneCam", cam_d)
    scene.collection.objects.link(cam)
    scene.camera = cam
    temp_objs.append(cam)

    # Locate hand centers for finger bone close-ups
    hand_l = arm_obj.data.bones.get("Hand.L")
    hand_r = arm_obj.data.bones.get("Hand.R")
    hl_pos = arm_obj.matrix_world @ hand_l.head_local if hand_l else Vector((0.72, -0.02, 0.85))
    hr_pos = arm_obj.matrix_world @ hand_r.head_local if hand_r else Vector((-0.72, -0.02, 0.85))

    shots = [
        ("01_bones_front.png", (0.0, -3.4, 1.08), (0.0, 0.0, 1.05), 48.0),
        ("02_bones_side.png", (-3.4, 0.0, 1.08), (0.0, 0.0, 1.05), 48.0),
        ("03_bones_hand_left.png", (hl_pos.x + 0.14, hl_pos.y - 0.56, hl_pos.z - 0.02), (hl_pos.x + 0.06, hl_pos.y - 0.02, hl_pos.z - 0.11), 58.0),
        ("04_bones_hand_right.png", (hr_pos.x - 0.14, hr_pos.y - 0.56, hr_pos.z - 0.02), (hr_pos.x - 0.06, hr_pos.y - 0.02, hr_pos.z - 0.11), 58.0),
    ]
    out_paths = []
    for fname, pos, tgt, lens in shots:
        cam.location = Vector(pos)
        cam.data.lens = lens
        cam.rotation_euler = (Vector(tgt) - Vector(pos)).normalized().to_track_quat("-Z", "Y").to_euler()
        p = RENDER_DIR / fname
        scene.render.filepath = str(p)
        bpy.ops.render.render(write_still=True)
        out_paths.append(str(p))

    # Restore original material & remove all temporary overlay objects
    deform_obj.data.materials.clear()
    for m in saved_mats:
        deform_obj.data.materials.append(m)
    for o in temp_objs:
        bpy.data.objects.remove(o, do_unlink=True)
    for m in (ghost_mat, bone_proxy_mat, joint_mat):
        bpy.data.materials.remove(m)
    if scene.world and scene.world.name == "BoneWorld":
        bpy.data.worlds.remove(scene.world)
    return out_paths


def main() -> None:
    if not STAGE2_BLEND.exists():
        raise FileNotFoundError(STAGE2_BLEND)

    bpy.ops.wm.open_mainfile(filepath=str(STAGE2_BLEND))
    deform_obj = bpy.data.objects["Substitute_Deform"]

    # Create full 52-bone humanoid armature
    arm_obj, probe_all = create_armature(deform_obj)

    # Initial automatic weights via Blender Bone Heat solver
    select_only([deform_obj, arm_obj])
    bpy.context.view_layer.objects.active = arm_obj
    bpy.ops.object.parent_set(type="ARMATURE_AUTO")

    # Refine weights (side bleed, finger isolation, smooth joints, limit 4)
    weight_report = refine_skin_weights(deform_obj, arm_obj, probe_all)

    # Save clean rest-pose Stage 3 .blend BEFORE generating X-ray bone overlays
    bpy.ops.wm.save_as_mainfile(filepath=str(STAGE3_BLEND))

    # Render X-ray bone placement verification PNGs
    renders = render_bone_xray_checks(deform_obj, arm_obj)

    # Build printable bone hierarchy list
    def build_tree(bone, depth=0):
        return {
            "name": bone.name,
            "depth": depth,
            "head": [round(float(x), 4) for x in bone.head_local],
            "tail": [round(float(x), 4) for x in bone.tail_local],
            "children": [build_tree(c, depth + 1) for c in bone.children],
        }

    roots = [b for b in arm_obj.data.bones if b.parent is None]
    hierarchy = [build_tree(r) for r in roots]

    metrics = {
        "blend_file": str(STAGE3_BLEND),
        "probe_summary": probe_all["probe"],
        "weight_report": weight_report,
        "hierarchy": hierarchy,
        "renders": renders,
    }
    METRICS_JSON.write_text(json.dumps(metrics, indent=2), encoding="utf-8")
    print(
        f"STAGE3_OK: bones={probe_all['probe']['total_bones']} "
        f"L_fingers={len(probe_all['probe']['left_fingers_detected'])} "
        f"R_fingers={len(probe_all['probe']['right_fingers_detected'])} "
        f"unweighted={weight_report['unweighted_vertices']}"
    )


if __name__ == "__main__":
    main()
