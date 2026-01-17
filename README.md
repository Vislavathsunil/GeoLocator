# GeoLocator - Draw and export GeoJSON features

A modern React + TypeScript web application for drawing and managing geometrical features on OpenStreetMap with advanced spatial constraints and GeoJSON export capabilities.

## 🎯 Features

### Core Functionality
- **Map Rendering**: Smooth OpenStreetMap tile rendering with zoom and pan controls
- **Drawing Tools**: Draw Circle, Rectangle, Polygon, and Line String geometries
- **Non-Overlapping Constraints**: Intelligent polygon overlap detection and auto-trimming
- **GeoJSON Export**: Export all drawn features in standard GeoJSON format
- **Dynamic Configuration**: Easily adjustable shape limits per type

### Key Capabilities
✅ **Smart Overlap Detection**
- Automatically detects overlaps between polygonal shapes (Circle, Rectangle, Polygon)
- Auto-trims overlapping areas to maintain non-overlapping polygons
- Blocks polygons that fully enclose or are enclosed by other polygons
- Line strings can freely cross polygons (excluded from overlap rules)

✅ **User-Friendly Interface**
- Side toolbar for easy tool access (no modal popups)
- Real-time shape count tracking
- Visual feedback for active drawing mode
- Feature list with delete functionality
- Error notifications with auto-dismiss

✅ **Professional Code Quality**
- Strict TypeScript typing throughout
- Modular architecture: `components`, `hooks`, `utils`, `services`
- Inline comments for complex logic
- Clean separation of concerns
- Custom React hooks for state management

## 📁 Project Structure

```
map-drawing-app/
├── src/
│   ├── components/
│   │   ├── Sidebar.tsx          # Drawing tools and feature management
│   │   └── MapContainer.tsx     # Map rendering and draw controls
│   ├── hooks/
│   │   └── useMapDrawing.ts     # Custom hook for drawing state
│   ├── utils/
│   │   └── geometryUtils.ts     # Geometry operations and GeoJSON handling
│   ├── services/
│   │   └── index.ts             # TypeScript interfaces and types
│   ├── App.tsx                  # Main application component
│   └── main.tsx                 # Application entry point
├── index.html
├── package.json
├── tsconfig.json
├── vite.config.ts
└── README.md
```

##  Getting Started

### Prerequisites
- Node.js (v16 or higher)
- npm or yarn

### Installation

1. **Install dependencies:**
```bash
npm install
```
2. **leaflet - Interactive map library**
```bash 
npm install leaflet
```
3. **leaflet-draw - Plugin for drawing shapes on Leaflet maps**
```bash
npm install leaflet-draw
```
4. **@turf/turf**
```bash
npm install @turf/turf
```


2. **Start development server:**
```bash
npm run dev
```

3. **Open your browser:**
Navigate to `http://localhost:5173`


##  How to Use

### Drawing Shapes

1. **Select a Tool**: Click on one of the shape buttons in the sidebar:
   - ⭕ Circle
   - ▢ Rectangle
   - ⬟ Polygon
   - 〰️ Line String

2. **Draw on Map**:
   - **Circle**: Click center, drag to set radius
   - **Rectangle**: Click and drag diagonally
   - **Polygon**: Click to add vertices, double-click to finish
   - **Line String**: Click to add points, double-click to finish

3. **Manage Features**:
   - View all drawn features in the "Features" list
   - Delete individual features using the ✕ button
   - Clear all features with the "Clear All" button

### Exporting Data

Click the "📥 Export GeoJSON" button to download all features as a `.geojson` file containing:
- All geometry data
- Shape type properties
- Additional metadata (e.g., circle radius and center)

## ⚙️ Configuration

### Adjusting Shape Limits

Edit the `SHAPE_CONFIGS` in `src/types/index.ts`:

```typescript
export const SHAPE_CONFIGS: Record<ShapeType, ShapeConfig> = {
  circle: { max: 10, color: '#3b82f6', icon: '⭕' },
  rectangle: { max: 10, color: '#10b981', icon: '▢' },
  polygon: { max: 10, color: '#8b5cf6', icon: '⬟' },
  linestring: { max: 15, color: '#f59e0b', icon: '〰️' },
};
```

**Customizable Properties:**
- `max`: Maximum number of shapes allowed
- `color`: Display color for the shape
- `icon`: Icon displayed in the UI

## 🔧 Technical Details

### Technologies Used
- **React 18**: Modern React with hooks
- **TypeScript**: Full type safety
- **Leaflet**: Map rendering and interaction
- **Leaflet.draw**: Drawing tools
- **Turf.js**: Advanced geospatial operations
- **Vite**: Fast development and build tool

### Spatial Algorithms

**Overlap Detection** (using Turf.js):
1. Check if new shape is fully contained: `turf.booleanContains()`
2. Check if new shape fully contains existing: `turf.booleanContains()`
3. Detect intersections: `turf.intersect()`
4. Auto-trim overlaps: `turf.difference()`


**The Goal**
- Requirement: Polygonal shapes (Circle, Rectangle, Polygon) must NOT overlap. If they do:

- Auto-trim the overlapping area
- Block if one shape fully encloses another


### State Management

The application uses a custom `useMapDrawing` hook that manages:
- Feature collection and CRUD operations
- Shape count tracking
- Overlap validation
- Error handling

### Sample GeoJSON export
```
{
  "type": "FeatureCollection",
  "features": [
    {
      "type": "Feature",
      "properties": {
        "shapeType": "polygon"
      },
      "geometry": {
        "type": "Polygon",
        "coordinates": [
          [
            [
              -222.124329,
              35.626701
            ],
            [
              -222.607727,
              35.158491
            ],
            [
              -222.745056,
              35.555189
            ],
            [
              -222.462158,
              35.92991
            ],
            [
              -222.124329,
              35.626701
            ]
          ]
        ]
      }
    },
    {
      "type": "Feature",
      "properties": {
        "shapeType": "circle",
        "radius": 29255.207728432313,
        "center": [
          35.40749599112483,
          -223.11859130859378
        ]
      },
      "geometry": {
        "type": "Polygon",
        "coordinates": [
          [
            [
              -223.11859130859375,
              35.670594031676536
            ],
            [
              -223.1503344893931,
              35.6693229949123
            ],
            [
              -223.18176896763356,
              35.665522246138686
            ],
            [
              -223.21258913080635,
              35.6592287461315
            ],
            [
              -223.242495512083,
              35.65050368496103
            ],
            [
              -223.27119777763102,
              35.639431869974054
            ],
            [
              -223.29841761275685,
              35.62612087852481
            ],
            [
              -223.32389147553613,
              35.61069998483527
            ],
            [
              -223.34737318855898,
              35.59331887279923
            ],
            [
              -223.36863634177743,
              35.57414614880365
            ],
            [
              -223.38747648214115,
              35.55336767069512
            ],
            [
              -223.4037130686812,
              35.53118471084366
            ],
            [
              -223.4171911748797,
              35.507811972833615
            ],
            [
              -223.42778292348004,
              35.48347548262605
            ],
            [
              -223.43538864228046,
              35.45841037608408
            ],
            [
              -223.43993773284294,
              35.43285860552642
            ],
            [
              -223.44138924739158,
              35.407066588480205
            ],
            [
              -223.43973217240475,
              35.381282822047325
            ],
            [
              -223.43498542049,
              35.35575548629037
            ],
            [
              -223.4271975350259,
              35.33073005979792
            ],
            [
              -223.41644611473765,
              35.30644697012211
            ],
            [
              -223.4028369678236,
              35.28313930110978
            ],
            [
              -223.3865030074583,
              35.261030578293116
            ],
            [
              -223.36760290245672,
              35.240332652484305
            ],
            [
              -223.3463194986075,
              35.22124370055084
            ],
            [
              -223.32285802766773,
              35.20394636105306
            ],
            [
              -223.29744412227998,
              35.18860602101916
            ],
            [
              -223.27032165613747,
              35.17536926863396
            ],
            [
              -223.2417504296047,
              35.164362525038364
            ],
            [
              -223.2120037217163,
              35.155690866793314
            ],
            [
              -223.18136573004904,
              35.149437048864904
            ],
            [
              -223.15012892040718,
              35.1456607362479
            ],
            [
              -223.11859130859375,
              35.14439795057313
            ],
            [
              -223.08705369678037,
              35.1456607362479
            ],
            [
              -223.0558168871385,
              35.149437048864904
            ],
            [
              -223.02517889547127,
              35.155690866793314
            ],
            [
              -222.99543218758285,
              35.164362525038364
            ],
            [
              -222.9668609610501,
              35.17536926863396
            ],
            [
              -222.93973849490757,
              35.18860602101916
            ],
            [
              -222.91432458951982,
              35.20394636105306
            ],
            [
              -222.89086311858003,
              35.22124370055084
            ],
            [
              -222.86957971473083,
              35.240332652484305
            ],
            [
              -222.8506796097292,
              35.261030578293116
            ],
            [
              -222.8343456493639,
              35.28313930110978
            ],
            [
              -222.82073650244988,
              35.30644697012211
            ],
            [
              -222.80998508216163,
              35.33073005979792
            ],
            [
              -222.80219719669753,
              35.35575548629037
            ],
            [
              -222.7974504447828,
              35.381282822047325
            ],
            [
              -222.79579336979597,
              35.407066588480205
            ],
            [
              -222.7972448843446,
              35.43285860552642
            ],
            [
              -222.80179397490707,
              35.45841037608408
            ],
            [
              -222.8093996937075,
              35.48347548262605
            ],
            [
              -222.81999144230784,
              35.507811972833615
            ],
            [
              -222.83346954850632,
              35.53118471084366
            ],
            [
              -222.84970613504638,
              35.55336767069512
            ],
            [
              -222.86854627541013,
              35.57414614880365
            ],
            [
              -222.88980942862855,
              35.59331887279923
            ],
            [
              -222.9132911416514,
              35.61069998483527
            ],
            [
              -222.93876500443068,
              35.62612087852481
            ],
            [
              -222.96598483955648,
              35.639431869974054
            ],
            [
              -222.99468710510456,
              35.65050368496103
            ],
            [
              -223.02459348638118,
              35.6592287461315
            ],
            [
              -223.055413649554,
              35.665522246138686
            ],
            [
              -223.08684812779444,
              35.6693229949123
            ],
            [
              -223.11859130859375,
              35.670594031676536
            ]
          ]
        ]
      }
    }
  ]
}
```



## 📝 Notes

- **Circle GeoJSON**: Circles are stored as polygon approximations for GeoJSON compatibility
- **Browser Support**: Modern browsers (Chrome, Firefox, Safari, Edge)
- **Performance**: Optimized for up to 100+ features on the map
 

