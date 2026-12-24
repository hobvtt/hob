extends Control
## Hob's main scene. The Director, Stage and Controller views start from here.

const PROTOCOL_VERSION := 1


func _ready() -> void:
	$Label.text = "Hob (protocol %d)" % PROTOCOL_VERSION
