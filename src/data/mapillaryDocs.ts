export const mapillaryArchitectureMarkdown = `
# Mobile Architecture Guide: Mapbox + Mapillary

This architectural guide covers how to replicate the click-to-sync workflow natively for mobile applications (iOS and Android) using their respective Mapbox and Mapillary SDKs.

## 1. High-Level Workflow 

The fundamental goal is to sync the state of a **Map instance** (2D/3D overhead view) with a **Street View instance** (360° point-of-view), resolving click events to physical street-level imagery.

1. **User Input:** User taps on the Mapbox Map (captures \`LatLng\`).
2. **Reverse Spatial Query:** The app queries the Mapillary Vector Tiles (or REST API) to find the nearest image node within a radius (e.g., 50 meters).
3. **Data Sync:** If an image ID is returned, update the Mapillary Viewer to transition to that \`imageId\`. Update the Mapbox Map marker to match the exact coordinates of the image node to visualize the "snap".
4. **Bi-directional Sync:** As the user pans/moves through the Street View sequence in Mapillary, the Mapillary SDK emits \`nodechanged\` events. You capture the new \`LatLng\` and update the Mapbox Map camera and marker heading.

---

## 2. Core Dependencies

### iOS (Swift UI / UIKit)
*   **Mapbox:** \`MapboxMaps\` (Swift SDK v10+)
*   **Mapillary:** Mapillary does not have a maintained official native Swift SDK for v4. **Standard Architecture Choice:** Wrap a \`WKWebView\` containing MapillaryJS inside a native \`UIViewRepresentable\`, communicating with a JS-Bridge (using \`WKScriptMessageHandler\`).

### Android (Kotlin / Jetpack Compose)
*   **Mapbox:** \`mapbox-maps-android\` (v10+)
*   **Mapillary:** Similar to iOS, Mapillary lacks an actively maintained Kotlin SDK for v4. **Standard Architecture Choice:** Use an \`AndroidView\` wrapping a native \`WebView\` running MapillaryJS, exposing JavaScript interfaces via \`addJavascriptInterface\`.

*Note: For the spatial query, you can use the Mapillary GraphQL REST API directly via Native HTTP clients (Retrofit/URLSession) rather than relying on the WebView.*

---

## 3. iOS Implementation Blueprint (Swift)

### 3.1 Resolving Taps (Mapbox)
In your \`MapboxMap\` instance, attach a gesture recognizer to listen for map taps.
\`\`\`swift
mapView.gestures.onMapTap.observe { [weak self] tapContext in
    let coordinate = tapContext.coordinate
    self?.searchNearestImage(at: coordinate)
}
\`\`\`

### 3.2 Finding the Nearest Image
Execute a network call to Mapillary Graph API using \`URLSession\`.
\`\`\`swift
func searchNearestImage(at coord: CLLocationCoordinate2D) {
    let bboxOffset = 0.0005
    let bbox = "\\(coord.longitude - bboxOffset),\\(coord.latitude - bboxOffset),\\(coord.longitude + bboxOffset),\\(coord.latitude + bboxOffset)"
    let url = URL(string: "https://graph.mapillary.com/images?fields=id,geometry&bbox=\\((bbox))&limit=1&access_token=\\((token))")!
    
    // ... execute request, parse JSON for data[0].id
    // On success:
    self.streetViewBridge.moveToImage(id: foundId)
}
\`\`\`

### 3.3 The Mapillary WebView Bridge
Create a \`WKWebView\` that loads your local \`viewer.html\`. Use \`evaluateJavaScript\` to send commands.
\`\`\`swift
func moveToImage(id: String) {
    webView.evaluateJavaScript("window.viewer.moveTo('\\(id)');", completionHandler: nil)
}
\`\`\`
Listen for callbacks from JS back to Swift:
\`\`\`swift
func userContentController(_ userContentController: WKUserContentController, didReceive message: WKScriptMessage) {
    if message.name == "mapillaryNodeChanged", let dict = message.body as? [String: Any] {
         // Update Mapbox Marker
         let lat = dict["lat"] as! Double
         let lng = dict["lng"] as! Double
         self.updateMapboxMarker(lat: lat, lng: lng)
    }
}
\`\`\`

---

## 4. Android Implementation Blueprint (Kotlin)

### 4.1 Resolving Taps (Mapbox)
Attach a click listener to the Mapbox plugin.
\`\`\`kotlin
mapView.gestures.addOnMapClickListener { point ->
    searchNearestImage(point.latitude(), point.longitude())
    true
}
\`\`\`

### 4.2 Finding the Nearest Image
Use OkHttp or Retrofit to query the Graph API natively, keeping the heavy lifting off the UI thread.
\`\`\`kotlin
@GET("images")
suspend fun fetchNearestImage(
    @Query("bbox") bbox: String,
    @Query("fields") fields: String = "id,geometry",
    @Query("limit") limit: Int = 1,
    @Query("access_token") token: String
): ImageResponse
\`\`\`

### 4.3 The Mapillary WebView Bridge
Create an Android \`WebView\`, enable JavaScript, and bind a native object.
\`\`\`kotlin
webView.settings.javaScriptEnabled = true
webView.addJavascriptInterface(object : Any() {
    @JavascriptInterface
    fun onNodeChanged(lat: Double, lng: Double) {
        runOnUiThread {
            updateMapboxMarker(lat, lng)
        }
    }
}, "AndroidBridge")
\`\`\`
To move the image when tapped on the Map:
\`\`\`kotlin
fun moveToImage(id: String) {
    webView.evaluateJavascript("window.viewer.moveTo('\${id}');", null)
}
\`\`\`

---

## 5. Performance Opportunities
1. **Cache Image IDs:** Rather than hitting the Graph API on every single click, you can load the [Mapillary Vector Tile overlay (MVT)](https://www.mapillary.com/developer/api-documentation/#vector-tiles) directly onto your Mapbox map as a layer. When the user taps, use Mapbox's \`queryRenderedFeatures\` to instantly get the image ID from the vector tile geometry. This completely bypasses the REST API for extreme performance.
2. **Debounce Viewer Restarts:** The MapillaryJS viewer is heavy. Initialize it once, hide it when \`null\`, show it when valid, and use \`.moveTo(id)\`. Never destroy and recreate the Viewer instance.
`;
