"use client";
import type { RunLang } from "@/lib/labRunner";
import { LabRunner } from "./LabRunner";
import { OpenInPocketCode, useAndroid } from "./OpenInPocketCode";

// The two ways to do a lab that runs in the browser. On an Android phone PocketCode comes first,
// as it always has; elsewhere (iPhone, laptop) the in-page editor does. On a wide screen the
// PocketCode card sits in the side column instead (see the lab page).
export function LabDoIt({ id, file, lang, next }: { id: string; file: string; lang: RunLang; next?: { id: string; title: string } }) {
  const android = useAndroid();
  const app = (
    <div key="app" className="lg:hidden">
      <OpenInPocketCode id={id} file={file} here />
    </div>
  );
  const runner = <LabRunner key="runner" id={id} lang={lang} next={next} />;
  return <div className="space-y-8">{android ? [app, runner] : [runner, app]}</div>;
}
