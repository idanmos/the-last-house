extends SceneTree

func _initialize():
	var file = FileAccess.open(OS.get_cmdline_user_args()[0], FileAccess.READ)
	var count = file.get_32()
	var coords = file.get_buffer(count * 12).to_float32_array()
	var points = PackedVector3Array()
	points.resize(count)
	for i in count:
		points[i] = Vector3(coords[i*3], coords[i*3+1], coords[i*3+2])
	var arrays = []
	arrays.resize(Mesh.ARRAY_MAX)
	arrays[Mesh.ARRAY_VERTEX] = points
	arrays[Mesh.ARRAY_INDEX] = file.get_buffer(file.get_length() - file.get_position()).to_int32_array()
	var mesh = ArrayMesh.new()
	mesh.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, arrays)
	var collision = mesh.create_trimesh_shape()
	var bounds = mesh.get_aabb()
	print(JSON.stringify([mesh.surface_get_array_len(0), mesh.surface_get_array_index_len(0), collision.get_faces().size(), bounds.size.x, bounds.size.y, bounds.size.z]))
	quit()
