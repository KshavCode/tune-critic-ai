import React, { useEffect, useRef } from 'react';
import * as d3 from 'd3';

interface ScoreGaugeProps {
  score: number;
  label?: string;
}

const ScoreGauge: React.FC<ScoreGaugeProps> = ({ score, label = "Readiness" }) => {
  const svgRef = useRef<SVGSVGElement>(null);
  
  useEffect(() => {
    if (!svgRef.current) return;

    const width = 200;
    const height = 120; // Half circle roughly
    const radius = Math.min(width, height) - 10;
    
    // Clear previous
    d3.select(svgRef.current).selectAll("*").remove();

    const svg = d3.select(svgRef.current)
      .attr("width", width)
      .attr("height", height + 20) // Extra space for text
      .append("g")
      .attr("transform", `translate(${width / 2},${height - 10})`);

    // Scale
    const scale = d3.scaleLinear().domain([0, 100]).range([-Math.PI / 2, Math.PI / 2]);

    // Background Arc
    const arcBg = d3.arc<any>()
      .innerRadius(radius - 15)
      .outerRadius(radius)
      .startAngle(-Math.PI / 2)
      .endAngle(Math.PI / 2);

    svg.append("path")
      .attr("d", arcBg as any)
      .attr("fill", "#2a2e37");

    // Foreground Arc
    const arcFg = d3.arc<any>()
      .innerRadius(radius - 15)
      .outerRadius(radius)
      .startAngle(-Math.PI / 2)
      .cornerRadius(10);

    // Color based on score
    let color = "#ef4444"; // Red
    if (score > 40) color = "#eab308"; // Yellow
    if (score > 70) color = "#00f0ff"; // Cyan
    if (score > 90) color = "#00ff94"; // Green

    const path = svg.append("path")
      .datum({ endAngle: -Math.PI / 2 })
      .attr("d", arcFg as any)
      .attr("fill", color);

    // Animation
    path.transition()
      .duration(1500)
      .attrTween("d", function(d) {
        const interpolate = d3.interpolate(d.endAngle, scale(score));
        return function(t) {
          d.endAngle = interpolate(t);
          return arcFg(d) || "";
        };
      });

    // Score Text
    svg.append("text")
      .attr("text-anchor", "middle")
      .attr("y", -20)
      .attr("class", "text-4xl font-bold font-mono fill-white")
      .text(0)
      .transition()
      .duration(1500)
      .tween("text", function() {
        const i = d3.interpolateRound(0, score);
        return function(t) {
          this.textContent = i(t).toString();
        };
      });

    // Label
    svg.append("text")
      .attr("text-anchor", "middle")
      .attr("y", 15)
      .attr("class", "text-sm uppercase tracking-widest fill-gray-400 font-sans")
      .text(label);

  }, [score, label]);

  return <svg ref={svgRef} className="mx-auto overflow-visible"></svg>;
};

export default ScoreGauge;