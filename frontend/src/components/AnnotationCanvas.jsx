import React, { useRef, useState, useEffect } from "react";
import { Stage, Layer, Image as KonvaImage, Line, Rect, Circle, Arrow } from "react-konva";

function useImage(url) {
  const [image, setImage] = useState(null);
  useEffect(() => {
    if (!url) return;
    const img = new window.Image();
    img.crossOrigin = "Anonymous";
    img.src = url;
    img.onload = () => setImage(img);
  }, [url]);
  return image;
}

export default function AnnotationCanvas({ imageUrl, initialShapes = null, onSave }) {
  const stageRef = useRef(null);
  const [tool, setTool] = useState("brush");
  const [shapes, setShapes] = useState(initialShapes || []);
  const [isDrawing, setIsDrawing] = useState(false);
  const [temp, setTemp] = useState(null);
  const image = useImage(imageUrl);

  useEffect(() => {
    if (initialShapes) setShapes(initialShapes);
  }, [initialShapes]);

  const handleMouseDown = (e) => {
    const stage = e.target.getStage();
    const pos = stage.getPointerPosition();
    if (tool === "brush") {
      const newLine = { type: "line", points: [pos.x, pos.y], stroke: "#ff3b30", strokeWidth: 3 };
      setShapes((s) => [...s, newLine]);
      setIsDrawing(true);
    } else if (tool === "rect") {
      setTemp({ type: "rect", x: pos.x, y: pos.y, w: 0, h: 0, stroke: "#ff3b30" });
      setIsDrawing(true);
    } else if (tool === "circle") {
      setTemp({ type: "circle", x: pos.x, y: pos.y, r: 0, stroke: "#ff3b30" });
      setIsDrawing(true);
    } else if (tool === "arrow") {
      setTemp({ type: "arrow", points: [pos.x, pos.y, pos.x, pos.y], stroke: "#ff3b30", strokeWidth: 4 });
      setIsDrawing(true);
    }
  };

  const handleMouseMove = (e) => {
    if (!isDrawing) return;
    const stage = e.target.getStage();
    const pos = stage.getPointerPosition();
    if (tool === "brush") {
      setShapes((s) => {
        const last = s[s.length - 1];
        last.points = last.points.concat([pos.x, pos.y]);
        return [...s.slice(0, -1), last];
      });
    } else if (tool === "rect" && temp) {
      const newTemp = { ...temp, w: pos.x - temp.x, h: pos.y - temp.y };
      setTemp(newTemp);
    } else if (tool === "circle" && temp) {
      const dx = pos.x - temp.x;
      const dy = pos.y - temp.y;
      const r = Math.sqrt(dx * dx + dy * dy);
      setTemp({ ...temp, r });
    } else if (tool === "arrow" && temp) {
      setTemp({ ...temp, points: [temp.points[0], temp.points[1], pos.x, pos.y] });
    }
  };

  const handleMouseUp = () => {
    setIsDrawing(false);
    if (temp) {
      setShapes((s) => [...s, temp]);
      setTemp(null);
    }
  };

  const clearAll = () => {
    setShapes([]);
    setTemp(null);
  };

  const handleSave = async () => {
    if (!stageRef.current) return;
    const dataURL = stageRef.current.toDataURL({ pixelRatio: 1 });
    const blob = await (await fetch(dataURL)).blob();
    const jsonStr = JSON.stringify(shapes);
    onSave(blob, jsonStr);
  };

  return (
    <div className="mt-4">
      <div className="flex gap-2 items-center mb-3">
        <label className="text-sm text-gray-600">Tool:</label>
        <select className="border rounded px-2 py-1" value={tool} onChange={(e) => setTool(e.target.value)}>
          <option value="brush">Brush (freehand)</option>
          <option value="rect">Rectangle</option>
          <option value="circle">Circle</option>
          <option value="arrow">Arrow</option>
        </select>

        <button className="ml-2 bg-gray-200 px-3 py-1 rounded" onClick={clearAll}>Clear</button>
        <button className="ml-auto bg-blue-600 text-white px-3 py-1 rounded" onClick={handleSave}>Save Annotated</button>
      </div>

      <div className="border rounded overflow-auto max-w-full">
        <Stage
          width={image ? Math.min(image.width, 900) : 800}
          height={image ? Math.min(image.height, 600) : 500}
          onMouseDown={handleMouseDown}
          onMousemove={handleMouseMove}
          onMouseup={handleMouseUp}
          ref={stageRef}
        >
          <Layer>
            {image && <KonvaImage image={image} x={0} y={0} />}
            {shapes.map((sh, i) => {
              if (sh.type === "line") {
                return <Line key={i} points={sh.points} stroke={sh.stroke} strokeWidth={sh.strokeWidth} tension={0.5} lineCap="round" lineJoin="round" />;
              }
              if (sh.type === "rect") {
                return <Rect key={i} x={sh.x} y={sh.y} width={sh.w} height={sh.h} stroke={sh.stroke} />;
              }
              if (sh.type === "circle") {
                return <Circle key={i} x={sh.x} y={sh.y} radius={sh.r} stroke={sh.stroke} />;
              }
              if (sh.type === "arrow") {
                return <Arrow key={i} points={sh.points} pointerLength={10} pointerWidth={10} stroke={sh.stroke} strokeWidth={sh.strokeWidth || 3} />;
              }
              return null;
            })}

            {temp && temp.type === "rect" && <Rect x={temp.x} y={temp.y} width={temp.w} height={temp.h} stroke={temp.stroke} dash={[6, 4]} />}
            {temp && temp.type === "circle" && <Circle x={temp.x} y={temp.y} radius={temp.r} stroke={temp.stroke} dash={[6, 4]} />}
            {temp && temp.type === "arrow" && <Arrow points={temp.points} stroke={temp.stroke} pointerLength={10} pointerWidth={10} />}
          </Layer>
        </Stage>
      </div>
    </div>
  );
}
