// Go — Fyne / Gio / Wails / templ. Tokens: dist/tokens/go/nexui/tokens.go → package nexui
package main

import (
	"fmt"

	"example.com/app/nexui"
)

func main() {
	fmt.Println("primary:", nexui.LightPrimary, "radius:", nexui.RadiusMd, "space-4:", nexui.Space4)
	// Fyne: canvas.NewRectangle(hexToColor(nexui.LightPrimary)); rect.CornerRadius = nexui.RadiusMd
}
