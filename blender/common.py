"""Shared Blender (`bpy`) helpers enforcing game-dev glTF 2.0 best practices.

Compatible with Blender 3.6, 4.x, and 5.x:
- 1 Blender Unit = 1 meter, applied scale (1, 1, 1)
- Sculpted bmesh primitives (curved panels, tapered limbs, hollow cones, beveled frames)
- Version-safe smooth shading + glTF exporter kwargs filtering
- Non-overlapping UV0 unwrap + Principled BSDF materials
- Strict mesh validation before export
"""
from __future__ import annotations

import math
from typing import Iterable, Optional, Tuple
import bpy
import bmesh
from mathutils import Vector

IS_BLENDER_4_1_PLUS = bpy.app.version >= (4, 1, 0)


def reset_scene() -> None:
    """Clear all objects, meshes, materials, and armatures for a clean build."""
    bpy.ops.wm.read_factory_settings(use_empty=True)


def ensure_collection(name: str) -> bpy.types.Collection:
    """Return or create a named collection linked to the active scene."""
    if name in bpy.data.collections:
        return bpy.data.collections[name]
    col = bpy.data.collections.new(name)
    bpy.context.scene.collection.children.link(col)
    return col


def link_to_collection(obj: bpy.types.Object, col: bpy.types.Collection) -> None:
    """Move object exclusively into the target collection."""
    for existing in list(obj.users_collection):
        existing.objects.unlink(obj)
    col.objects.link(obj)


def select_only(objs: Iterable[bpy.types.Object]) -> None:
    """Select only the specified objects and set the first as active."""
    bpy.ops.object.select_all(action="DESELECT")
    obj_list = list(objs)
    for o in obj_list:
        o.select_set(True)
    if obj_list:
        bpy.context.view_layer.objects.active = obj_list[0]


def apply_transforms(obj: bpy.types.Object, location: bool = False, rotation: bool = True, scale: bool = True) -> None:
    """Apply object transforms cleanly."""
    select_only([obj])
    bpy.ops.object.transform_apply(location=location, rotation=rotation, scale=scale)


def _shift_origin_to_world_point(obj: bpy.types.Object, target_world: Vector) -> None:
    mesh = obj.data
    if not isinstance(mesh, bpy.types.Mesh):
        return
    mat_world = obj.matrix_world.copy()
    for v in mesh.vertices:
        v.co = (mat_world @ v.co) - target_world
    obj.location = Vector((0.0, 0.0, 0.0))
    obj.rotation_euler = (0.0, 0.0, 0.0)
    mesh.update()


def set_origin_bottom_center(obj: bpy.types.Object) -> None:
    """Move mesh vertices so the object's origin sits at bottom-center (Z = 0)."""
    mesh = obj.data
    if not isinstance(mesh, bpy.types.Mesh) or not mesh.vertices:
        return
    apply_transforms(obj, location=False, rotation=True, scale=True)
    coords = [obj.matrix_world @ v.co for v in mesh.vertices]
    center = Vector((
        (min(c.x for c in coords) + max(c.x for c in coords)) * 0.5,
        (min(c.y for c in coords) + max(c.y for c in coords)) * 0.5,
        min(c.z for c in coords),
    ))
    _shift_origin_to_world_point(obj, center)


def set_origin_top_center(obj: bpy.types.Object) -> None:
    """Move mesh vertices so the object's origin sits at top-center (Z = 0 at ceiling mount)."""
    mesh = obj.data
    if not isinstance(mesh, bpy.types.Mesh) or not mesh.vertices:
        return
    apply_transforms(obj, location=False, rotation=True, scale=True)
    coords = [obj.matrix_world @ v.co for v in mesh.vertices]
    center = Vector((
        (min(c.x for c in coords) + max(c.x for c in coords)) * 0.5,
        (min(c.y for c in coords) + max(c.y for c in coords)) * 0.5,
        max(c.z for c in coords),
    ))
    _shift_origin_to_world_point(obj, center)


def set_origin_hinge_edge(obj: bpy.types.Object) -> None:
    """Place origin at min-X, center-Y, min-Z so doors swing cleanly around X=0."""
    mesh = obj.data
    if not isinstance(mesh, bpy.types.Mesh) or not mesh.vertices:
        return
    apply_transforms(obj, location=False, rotation=True, scale=True)
    coords = [obj.matrix_world @ v.co for v in mesh.vertices]
    hinge = Vector((
        min(c.x for c in coords),
        (min(c.y for c in coords) + max(c.y for c in coords)) * 0.5,
        min(c.z for c in coords),
    ))
    _shift_origin_to_world_point(obj, hinge)


def _apply_smooth_shading(obj: bpy.types.Object, angle_deg: float = 38.0) -> None:
    if obj.type != "MESH":
        return
    select_only([obj])
    if IS_BLENDER_4_1_PLUS:
        bpy.ops.object.shade_smooth_by_angle(angle=math.radians(angle_deg))
    else:
        bpy.ops.object.shade_smooth()
        if hasattr(obj.data, "use_auto_smooth"):
            obj.data.use_auto_smooth = True
            obj.data.auto_smooth_angle = math.radians(angle_deg)


def add_bevel_and_normals(obj: bpy.types.Object, width: float = 0.006, segments: int = 1) -> None:
    """Apply subtle micro-bevels for specular edge catch and clean shading."""
    if obj.type != "MESH":
        return
    mesh = obj.data
    bm = bmesh.new()
    bm.from_mesh(mesh)
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-5)
    if width > 0 and len(bm.edges) > 0:
        bmesh.ops.bevel(
            bm,
            geom=list(bm.edges),
            offset=width,
            segments=segments,
            profile=0.5,
            affect="EDGES",
            clamp_overlap=True,
        )
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.to_mesh(mesh)
    bm.free()
    _apply_smooth_shading(obj, 38.0)


def smart_uv_unwrap(obj: bpy.types.Object) -> None:
    """Create a clean non-overlapping UV0 map via smart projection."""
    if obj.type != "MESH":
        return
    mesh = obj.data
    if not mesh.uv_layers:
        mesh.uv_layers.new(name="UVMap")
    select_only([obj])
    bpy.ops.object.mode_set(mode="EDIT")
    bpy.ops.mesh.select_all(action="SELECT")
    bpy.ops.uv.smart_project(angle_limit=math.radians(66.0), island_margin=0.02)
    bpy.ops.object.mode_set(mode="OBJECT")


def make_pbr_material(
    name: str,
    base_color: Tuple[float, float, float, float],
    roughness: float = 0.65,
    metallic: float = 0.0,
    emission_color: Optional[Tuple[float, float, float, float]] = None,
    emission_strength: float = 0.0,
) -> bpy.types.Material:
    """Create or reuse a glTF 2.0 compatible Principled BSDF material."""
    if name in bpy.data.materials:
        return bpy.data.materials[name]
    mat = bpy.data.materials.new(name=name)
    mat.use_nodes = True
    nt = mat.node_tree
    bsdf = nt.nodes.get("Principled BSDF") or nt.nodes.new("ShaderNodeBsdfPrincipled")
    bsdf.inputs["Base Color"].default_value = base_color
    bsdf.inputs["Roughness"].default_value = roughness
    bsdf.inputs["Metallic"].default_value = metallic
    if emission_color is not None:
        if "Emission Color" in bsdf.inputs:
            bsdf.inputs["Emission Color"].default_value = emission_color
            bsdf.inputs["Emission Strength"].default_value = emission_strength
        elif "Emission" in bsdf.inputs:
            bsdf.inputs["Emission"].default_value = emission_color
            if "Emission Strength" in bsdf.inputs:
                bsdf.inputs["Emission Strength"].default_value = emission_strength
    return mat


def _link_obj(name: str, mesh: bpy.types.Mesh, mat: bpy.types.Material, col: Optional[bpy.types.Collection]) -> bpy.types.Object:
    obj = bpy.data.objects.new(name, mesh)
    (col.objects if col else bpy.context.scene.collection.objects).link(obj)
    obj.data.materials.append(mat)
    return obj


def create_box(
    name: str,
    size: Tuple[float, float, float],
    center: Tuple[float, float, float],
    mat: bpy.types.Material,
    bevel: float = 0.005,
    segments: int = 1,
    rotation_euler: Tuple[float, float, float] = (0.0, 0.0, 0.0),
    col: Optional[bpy.types.Collection] = None,
) -> bpy.types.Object:
    """Create a metric box primitive with micro-bevels and optional rotation."""
    mesh = bpy.data.meshes.new(name)
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1.0)
    for v in bm.verts:
        v.co.x *= size[0]
        v.co.y *= size[1]
        v.co.z *= size[2]
    bm.to_mesh(mesh)
    bm.free()

    obj = _link_obj(name, mesh, mat, col)
    obj.location = center
    obj.rotation_euler = rotation_euler
    apply_transforms(obj, location=False, rotation=True, scale=True)
    if bevel > 0:
        add_bevel_and_normals(obj, width=bevel, segments=segments)
    return obj


def create_tapered_cylinder(
    name: str,
    radius_bot: float,
    radius_top: float,
    depth: float,
    center: Tuple[float, float, float],
    mat: bpy.types.Material,
    segments: int = 16,
    rotation_euler: Tuple[float, float, float] = (0.0, 0.0, 0.0),
    col: Optional[bpy.types.Collection] = None,
) -> bpy.types.Object:
    """Create a tapered cylinder/cone frustum at exact metric dimensions."""
    mesh = bpy.data.meshes.new(name)
    bm = bmesh.new()
    bmesh.ops.create_cone(
        bm,
        cap_ends=True,
        cap_tris=False,
        segments=segments,
        radius1=radius_bot,
        radius2=radius_top,
        depth=depth,
    )
    bm.to_mesh(mesh)
    bm.free()

    obj = _link_obj(name, mesh, mat, col)
    obj.location = center
    obj.rotation_euler = rotation_euler
    apply_transforms(obj, location=False, rotation=True, scale=True)
    _apply_smooth_shading(obj, 42.0)
    return obj


def create_cylinder(
    name: str,
    radius: float,
    depth: float,
    center: Tuple[float, float, float],
    mat: bpy.types.Material,
    segments: int = 16,
    rotation_euler: Tuple[float, float, float] = (0.0, 0.0, 0.0),
    col: Optional[bpy.types.Collection] = None,
) -> bpy.types.Object:
    """Create a straight cylinder primitive."""
    return create_tapered_cylinder(name, radius, radius, depth, center, mat, segments, rotation_euler, col)


def create_uv_sphere(
    name: str,
    radius: float,
    scale_xyz: Tuple[float, float, float],
    center: Tuple[float, float, float],
    mat: bpy.types.Material,
    u_segments: int = 16,
    v_segments: int = 10,
    rotation_euler: Tuple[float, float, float] = (0.0, 0.0, 0.0),
    col: Optional[bpy.types.Collection] = None,
) -> bpy.types.Object:
    """Create a sculpted ellipsoid sphere for organic silhouettes and rounded hardware."""
    mesh = bpy.data.meshes.new(name)
    bm = bmesh.new()
    bmesh.ops.create_uvsphere(bm, u_segments=u_segments, v_segments=v_segments, radius=radius)
    for v in bm.verts:
        v.co.x *= scale_xyz[0]
        v.co.y *= scale_xyz[1]
        v.co.z *= scale_xyz[2]
    bm.to_mesh(mesh)
    bm.free()

    obj = _link_obj(name, mesh, mat, col)
    obj.location = center
    obj.rotation_euler = rotation_euler
    apply_transforms(obj, location=False, rotation=True, scale=True)
    _apply_smooth_shading(obj, 55.0)
    return obj


def create_hollow_cone(
    name: str,
    r_bot: float,
    r_top: float,
    height: float,
    thickness: float,
    center: Tuple[float, float, float],
    mat: bpy.types.Material,
    segments: int = 20,
    rotation_euler: Tuple[float, float, float] = (0.0, 0.0, 0.0),
    col: Optional[bpy.types.Collection] = None,
) -> bpy.types.Object:
    """Create an open hollow conical shade with real inner/outer wall thickness."""
    mesh = bpy.data.meshes.new(name)
    bm = bmesh.new()
    bmesh.ops.create_cone(
        bm, cap_ends=False, cap_tris=False, segments=segments,
        radius1=r_bot, radius2=r_top, depth=height,
    )
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.to_mesh(mesh)
    bm.free()

    obj = _link_obj(name, mesh, mat, col)
    obj.location = center
    obj.rotation_euler = rotation_euler
    solid = obj.modifiers.new("Solidify", "SOLIDIFY")
    solid.thickness = thickness
    solid.offset = 0.0
    select_only([obj])
    bpy.ops.object.modifier_apply(modifier="Solidify")
    apply_transforms(obj, location=False, rotation=True, scale=True)
    _apply_smooth_shading(obj, 45.0)
    return obj


def create_curved_panel(
    name: str,
    width: float,
    depth: float,
    thickness: float,
    bend_z: float,
    center: Tuple[float, float, float],
    mat: bpy.types.Material,
    subdiv_x: int = 6,
    subdiv_y: int = 6,
    bend_axis: str = "x",
    rotation_euler: Tuple[float, float, float] = (0.0, 0.0, 0.0),
    col: Optional[bpy.types.Collection] = None,
) -> bpy.types.Object:
    """Create an ergonomically curved plywood seat, backrest, or arched open book page."""
    mesh = bpy.data.meshes.new(name)
    bm = bmesh.new()
    nx, ny = max(2, subdiv_x), max(2, subdiv_y)
    grid = []
    for iy in range(ny + 1):
        row = []
        ty = (iy / ny) - 0.5
        for ix in range(nx + 1):
            tx = (ix / nx) - 0.5
            u = tx if bend_axis == "x" else ty
            dz = bend_z * (4.0 * u * u)
            row.append(bm.verts.new((tx * width, ty * depth, dz)))
        grid.append(row)
    for iy in range(ny):
        for ix in range(nx):
            bm.faces.new((grid[iy][ix], grid[iy][ix + 1], grid[iy + 1][ix + 1], grid[iy + 1][ix]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.to_mesh(mesh)
    bm.free()

    obj = _link_obj(name, mesh, mat, col)
    obj.location = center
    obj.rotation_euler = rotation_euler
    solid = obj.modifiers.new("Solidify", "SOLIDIFY")
    solid.thickness = thickness
    solid.offset = 0.0
    select_only([obj])
    bpy.ops.object.modifier_apply(modifier="Solidify")
    apply_transforms(obj, location=False, rotation=True, scale=True)
    _apply_smooth_shading(obj, 42.0)
    return obj


def create_beveled_frame(
    name_prefix: str,
    outer_w: float,
    outer_h: float,
    member_w: float,
    depth: float,
    center: Tuple[float, float, float],
    mat: bpy.types.Material,
    bevel: float = 0.003,
    col: Optional[bpy.types.Collection] = None,
) -> list[bpy.types.Object]:
    """Create 4 clean beveled frame bars forming a rectangular opening in the XZ plane."""
    cx, cy, cz = center
    hw = outer_w * 0.5 - member_w * 0.5
    hh = outer_h * 0.5 - member_w * 0.5
    return [
        create_box(f"{name_prefix}_top", (outer_w, depth, member_w), (cx, cy, cz + hh), mat, bevel=bevel, col=col),
        create_box(f"{name_prefix}_bot", (outer_w, depth, member_w), (cx, cy, cz - hh), mat, bevel=bevel, col=col),
        create_box(f"{name_prefix}_l", (member_w, depth, outer_h - member_w * 2), (cx - hw, cy, cz), mat, bevel=bevel, col=col),
        create_box(f"{name_prefix}_r", (member_w, depth, outer_h - member_w * 2), (cx + hw, cy, cz), mat, bevel=bevel, col=col),
    ]


def join_objects(name: str, parts: list[bpy.types.Object], col: Optional[bpy.types.Collection] = None) -> bpy.types.Object:
    """Join multiple mesh parts into a single clean mesh object with UV0."""
    select_only(parts)
    bpy.ops.object.join()
    joined = bpy.context.view_layer.objects.active
    joined.name = name
    if col:
        link_to_collection(joined, col)
    apply_transforms(joined, location=False, rotation=True, scale=True)
    smart_uv_unwrap(joined)
    return joined


def count_triangles(obj: bpy.types.Object) -> int:
    """Count triangulated faces of a mesh object."""
    if obj.type != "MESH":
        return 0
    deps = bpy.context.evaluated_depsgraph_get()
    eval_obj = obj.evaluated_get(deps)
    mesh = eval_obj.to_mesh()
    mesh.calc_loop_triangles()
    tris = len(mesh.loop_triangles)
    eval_obj.to_mesh_clear()
    return tris


def validate_and_export_glb(filepath: str, objs: list[bpy.types.Object], max_tris: int, has_animations: bool = False) -> dict:
    """Validate pivots, scale, UVs, and triangle budget, then export glTF 2.0 binary (.glb)."""
    total_tris = 0
    for o in objs:
        assert max(abs(o.scale.x - 1.0), abs(o.scale.y - 1.0), abs(o.scale.z - 1.0)) < 1e-4, f"{o.name} unapplied scale"
        if o.type == "MESH":
            assert len(o.data.uv_layers) > 0, f"{o.name} missing UV layer"
            total_tris += count_triangles(o)
    if total_tris > max_tris:
        raise ValueError(f"{filepath} exceeded triangle budget: {total_tris} > {max_tris}")

    select_only(objs)
    raw_kwargs = {
        "filepath": filepath,
        "export_format": "GLB",
        "use_selection": True,
        "export_yup": True,
        "export_apply": True,
        "export_normals": True,
        "export_tangents": True,
        "export_materials": "EXPORT",
        "export_animations": has_animations,
    }
    valid_props = set(bpy.ops.export_scene.gltf.get_rna_type().properties.keys())
    safe_kwargs = {k: v for k, v in raw_kwargs.items() if k in valid_props}
    bpy.ops.export_scene.gltf(**safe_kwargs)
    return {"tris": total_tris, "filepath": filepath}
