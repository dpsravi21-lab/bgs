import { useState } from 'react';
import ReactMarkdown from 'react-markdown';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { vscDarkPlus } from 'react-syntax-highlighter/dist/esm/styles/prism';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { mapillaryArchitectureMarkdown } from '../data/mapillaryDocs';
import { FileCode2, Download, Smartphone } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Link } from 'react-router-dom';

const htmlExample = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>MapLibre + Mapillary Sync Example</title>
  
  <!-- MapLibre GL JS -->
  <link href="https://unpkg.com/maplibre-gl@4.0.0/dist/maplibre-gl.css" rel="stylesheet" />
  <script src="https://unpkg.com/maplibre-gl@4.0.0/dist/maplibre-gl.js"></script>

  <!-- Mapillary JS -->
  <link href="https://unpkg.com/mapillary-js@4.1.2/dist/mapillary.css" rel="stylesheet" />
  <script src="https://unpkg.com/mapillary-js@4.1.2/dist/mapillary.js"></script>

  <style>
    body { margin: 0; padding: 0; font-family: sans-serif; display: flex; height: 100vh; flex-direction: column; }
    header { padding: 16px; background: #0f172a; color: white; }
    .container { flex: 1; display: flex; flex-direction: row; }
    #map { width: 50%; height: 100%; border-right: 2px solid #ccc; }
    #mly { width: 50%; height: 100%; background-color: #f1f5f9; display: flex; align-items: center; justify-content: center; color: #475569; position: relative;}
    
    @media (max-width: 768px) {
      .container { flex-direction: column; }
      #map, #mly { width: 100%; height: 50%; border-right: none; border-bottom: 2px solid #ccc; }
    }
  </style>
</head>
<body>
  <header>
    <a href="/" style="color:white; text-decoration: none;">&larr; Back</a>
    <h2 style="margin: 8px 0;">MapLibre & Mapillary Street View Explorer</h2>
    <p style="margin:0; opacity: 0.8;">Click anywhere on the map to find the nearest Mapillary 360-degree street view.</p>
  </header>
  
  <div class="container">
    <div id="map"></div>
    <div id="mly">
      <div id="mly-placeholder">Click on the map to load a street view image.</div>
    </div>
  </div>

  <script>
    // Replace with your Mapillary Client Token (from mapillary.com/dashboard/developers)
    const MAPILLARY_CLIENT_TOKEN = 'MLY|YOUR_TOKEN_HERE';
    
    // Initialize MapLibre GL JS Map
    const map = new maplibregl.Map({
      container: 'map',
      style: 'https://basemaps.cartocdn.com/gl/voyager-gl-style/style.json',
      center: [-122.4194, 37.7749], // San Francisco
      zoom: 14
    });

    let mapillaryViewer = null;
    let marker = null;

    // Helper to fetch nearest Mapillary Image ID using Mapillary Graph API
    async function getNearestImageId(lng, lat) {
      const bboxOffset = 0.0005; // ~50m boundary
      const bbox = \`\${lng - bboxOffset},\${lat - bboxOffset},\${lng + bboxOffset},\${lat + bboxOffset}\`;
      const url = \`https://graph.mapillary.com/images?fields=id,geometry&bbox=\${bbox}&limit=1&access_token=\${MAPILLARY_CLIENT_TOKEN}\`;
      
      try {
        const response = await fetch(url);
        const data = await response.json();
        if (data.data && data.data.length > 0) {
          return { id: data.data[0].id, lngLat: data.data[0].geometry.coordinates };
        }
        return null;
      } catch (error) {
        console.error("Error fetching image:", error);
        return null;
      }
    }

    // Map click event listener
    map.on('click', async (e) => {
      const { lng, lat } = e.lngLat;
      const placeholder = document.getElementById('mly-placeholder');
      placeholder.style.display = 'block';
      placeholder.innerText = 'Searching...';
      
      if (!marker) {
        marker = new maplibregl.Marker({ color: '#f59e0b' }).setLngLat([lng, lat]).addTo(map);
      } else {
        marker.setLngLat([lng, lat]);
      }

      const match = await getNearestImageId(lng, lat);

      if (match) {
        placeholder.style.display = 'none';
        marker.setLngLat(match.lngLat);
        
        if (!mapillaryViewer) {
          mapillaryViewer = new mapillary.Viewer({
            accessToken: MAPILLARY_CLIENT_TOKEN,
            container: 'mly',
            imageId: match.id,
            component: { cover: false, direction: true }
          });
          
          mapillaryViewer.on('nodechanged', (node) => {
            marker.setLngLat([node.latLon.lon, node.latLon.lat]);
            map.panTo([node.latLon.lon, node.latLon.lat]);
          });
        } else {
          mapillaryViewer.moveTo(match.id);
        }
      } else {
        placeholder.innerText = 'No street view found within 50m of this location.';
      }
    });

    map.addControl(new maplibregl.NavigationControl());
  </script>
</body>
</html>`;

export default function DeveloperDocs() {
  const [activeTab, setActiveTab] = useState<'html' | 'mobile'>('html');

  return (
    <div className="max-w-7xl mx-auto py-12 px-6">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-slate-900 dark:text-white mb-4">Mapillary & Mapbox Developer Guide</h1>
        <p className="text-slate-600 dark:text-slate-400 max-w-3xl">
          Everything you need to integrate free MapLibre/Mapbox interactive maps with the open-source Mapillary 360-degree street view data.
          Includes both the web implementation and the mobile native architecture guide.
        </p>
      </div>

      <div className="flex gap-4 mb-8 border-b border-slate-200 dark:border-slate-800 pb-2">
        <button
          onClick={() => setActiveTab('html')}
          className={`flex items-center gap-2 pb-2 px-4 font-semibold transition-colors ${activeTab === 'html' ? 'text-yellow-600 border-b-2 border-yellow-600' : 'text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'}`}
        >
          <FileCode2 className="w-5 h-5" />
          Web Implementation (HTML/JS)
        </button>
        <button
          onClick={() => setActiveTab('mobile')}
          className={`flex items-center gap-2 pb-2 px-4 font-semibold transition-colors ${activeTab === 'mobile' ? 'text-yellow-600 border-b-2 border-yellow-600' : 'text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'}`}
        >
          <Smartphone className="w-5 h-5" />
          Mobile Architecture (iOS & Android)
        </button>
      </div>

      {activeTab === 'html' && (
        <Card className="bg-slate-900 border-slate-800 rounded-2xl overflow-hidden shadow-2xl">
          <CardHeader className="bg-slate-950 border-b border-slate-800 flex flex-row items-center justify-between pb-4">
            <div>
              <CardTitle className="text-white text-lg flex items-center gap-2">
                <FileCode2 className="w-5 h-5 text-yellow-500" /> index.html
              </CardTitle>
              <p className="text-slate-400 text-sm mt-1">Clean, working implementation of MapLibre + Mapillary sync.</p>
            </div>
            <div className="flex gap-3">
              <Button render={<a href="/mapillary-example.html" target="_blank" rel="noopener noreferrer" />} variant="outline" className="bg-slate-900 border-slate-700 text-white hover:bg-slate-800">
                Run Live Demo
              </Button>
            </div>
          </CardHeader>
          <CardContent className="p-0">
            <SyntaxHighlighter
              language="html"
              style={vscDarkPlus}
              customStyle={{ margin: 0, padding: '2rem', background: 'transparent' }}
            >
              {htmlExample}
            </SyntaxHighlighter>
          </CardContent>
        </Card>
      )}

      {activeTab === 'mobile' && (
        <Card className="bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden shadow-xl">
          <CardHeader className="bg-slate-50 dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800">
            <CardTitle className="text-slate-900 dark:text-white text-lg flex items-center gap-2">
              <Smartphone className="w-5 h-5 text-blue-500" /> Mobile Architecture Blueprint
            </CardTitle>
            <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">Guide for replicating click-to-sync native workflows.</p>
          </CardHeader>
          <CardContent className="p-8 prose dark:prose-invert max-w-none">
            <ReactMarkdown
              components={{
                code({node, inline, className, children, ...props}: any) {
                  const match = /language-(\w+)/.exec(className || '')
                  return !inline && match ? (
                    <SyntaxHighlighter
                      style={vscDarkPlus as any}
                      language={match[1]}
                      PreTag="div"
                      {...props}
                    >
                      {String(children).replace(/\\n$/, '')}
                    </SyntaxHighlighter>
                  ) : (
                    <code className={className} {...props}>
                      {children}
                    </code>
                  )
                }
              }}
            >
              {mapillaryArchitectureMarkdown}
            </ReactMarkdown>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
