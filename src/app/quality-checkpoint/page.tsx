"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { Canvas } from "@react-three/fiber";
import * as THREE from "three";
import { ArrowLeft, Building2, School, Shirt } from "lucide-react";
import { CampusDemoA } from "@/components/quality/CampusDemoA";
import { ClassroomDemoC } from "@/components/quality/ClassroomDemoC";
import { UniformDemoB, type GirlUniformMode } from "@/components/quality/UniformDemoB";

type DemoKey = "A" | "B" | "C";

/**
 * Mandatory Visual Quality Checkpoint Route (`/quality-checkpoint`).
 * Showcases the three upgraded PBR/HDRI/water/uniform demonstrations
 * while preserving all 20 existing story scenes intact at `/`.
 */
export default function QualityCheckpointPage() {
  const [demo, setDemo] = useState<DemoKey>("A");
  const [girlBottom, setGirlBottom] = useState<GirlUniformMode>("skirt");

  const camConfig =
    demo === "A"
      ? { position: [0.8, 3.6, 11.4] as [number, number, number], fov: 44 }
      : demo === "B"
      ? { position: [0, 1.48, 2.75] as [number, number, number], fov: 36 }
      : { position: [4.6, 2.55, -3.1] as [number, number, number], fov: 48 };

  return (
    <main className="relative h-screen w-screen overflow-hidden bg-[#111317] text-white">
      <Canvas
        key={demo}
        shadows
        dpr={[1, 1.75]}
        camera={camConfig}
        gl={{
          antialias: true,
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.0,
        }}
      >
        <Suspense fallback={null}>
          {demo === "A" && <CampusDemoA />}
          {demo === "B" && <UniformDemoB girlBottom={girlBottom} />}
          {demo === "C" && <ClassroomDemoC />}
        </Suspense>
      </Canvas>

      {/* Clean minimal header */}
      <div className="fixed left-4 top-4 z-20 flex flex-wrap items-center gap-2">
        <Link
          href="/"
          className="flex items-center gap-1.5 rounded-full border border-white/20 bg-black/55 px-3.5 py-2 text-xs font-medium backdrop-blur-md hover:border-white/50"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Back to Film</span>
        </Link>
        <div className="rounded-full border border-white/15 bg-black/55 px-4 py-2 text-xs tracking-wide text-white/90 backdrop-blur-md">
          Visual Quality Checkpoint • PBR + HDRI (No Sepia Wash)
        </div>
      </div>

      {/* Demo selector pills */}
      <div className="fixed bottom-5 left-1/2 z-20 flex -translate-x-1/2 flex-wrap items-center justify-center gap-2 rounded-full border border-white/20 bg-black/60 p-1.5 backdrop-blur-md">
        <button
          onClick={() => setDemo("A")}
          className={`flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-medium transition ${
            demo === "A" ? "bg-white text-black" : "text-white/80 hover:text-white"
          }`}
        >
          <Building2 className="h-3.5 w-3.5" />
          <span>A • Campus &amp; Fountain</span>
        </button>
        <button
          onClick={() => setDemo("B")}
          className={`flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-medium transition ${
            demo === "B" ? "bg-white text-black" : "text-white/80 hover:text-white"
          }`}
        >
          <Shirt className="h-3.5 w-3.5" />
          <span>B • Uniform PBR Close-Up</span>
        </button>
        <button
          onClick={() => setDemo("C")}
          className={`flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-medium transition ${
            demo === "C" ? "bg-white text-black" : "text-white/80 hover:text-white"
          }`}
        >
          <School className="h-3.5 w-3.5" />
          <span>C • PBR Classroom</span>
        </button>
      </div>

      {/* Honest status & configurable controls per demo */}
      <div className="fixed right-4 top-4 z-20 max-w-xs rounded-2xl border border-white/15 bg-black/60 p-3.5 text-[11px] leading-relaxed text-white/85 backdrop-blur-md">
        {demo === "A" && (
          <p>
            <strong>Demo A:</strong> Multi-storey campus using verified CC0 Poly Haven HDRI sky &amp;
            AmbientCG PBR maps (Plaster, Paving, Grass, Wood, Concrete) with continuous gravity-arc
            transparent water fountain streams.
          </p>
        )}
        {demo === "B" && (
          <>
            <p>
              <strong>Demo B:</strong> Woven <strong>maroon + black micro-check</strong> &amp; khaki
              twill PBR uniforms on tailor stands. <em>Rigged stylized human GLBs pending</em>{" "}
              (see <code>ASSET_MANIFEST.md</code>).
            </p>
            <div className="mt-2 flex gap-1.5">
              {(["skirt", "pinafore", "trousers"] as GirlUniformMode[]).map((m) => (
                <button
                  key={m}
                  onClick={() => setGirlBottom(m)}
                  className={`rounded-full px-2.5 py-1 text-[10px] capitalize ${
                    girlBottom === m ? "bg-white text-black" : "bg-white/15 text-white/80"
                  }`}
                >
                  {m}
                </button>
              ))}
            </div>
          </>
        )}
        {demo === "C" && (
          <p>
            <strong>Demo C:</strong> PBR classroom (Tiles, Plaster, Teak Wood, posters, HDRI
            daylight). Coloured markers on the center bench lock the Trio seating (
            <span className="text-rose-300">Song +X</span> |{" "}
            <span className="text-sky-300">Boy 0</span> |{" "}
            <span className="text-emerald-300">Friend -X</span>).
          </p>
        )}
      </div>
    </main>
  );
}
