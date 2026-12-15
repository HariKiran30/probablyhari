import { createFileRoute } from "@tanstack/react-router";
import { ArrowDown, ArrowUpRight } from "lucide-react";
import { useEffect, useRef, useState, type CSSProperties, type ReactNode, type RefObject } from "react";

import badminton from "@/assets/obj3d-badminton.webp";
import cricket from "@/assets/obj-cricket.png";
import astronaut from "@/assets/obj3d-astronaut.webp";
import brain from "@/assets/obj3d-brain.webp";
import camera from "@/assets/camera.webp";
import kalari from "@/assets/me-kalari.webp";
import climber from "@/assets/climber.webp";
import helmetCover from "@/assets/project-helmet.webp";
import receptionistCover from "@/assets/project-receptionist.webp";
import urbanCover from "@/assets/project-urban.webp";
import globe from "@/assets/obj3d-globe.webp";
import headphones from "@/assets/obj3d-headphones.webp";
import keys from "@/assets/keys.png";
import me from "@/assets/me-03.png";
import laptop from "@/assets/obj3d-laptop.png";
import { ParticleText } from "@/components/particle-text";
import { Button } from "@/components/ui/button";
import { jsonLd, pageMeta, person, SITE_URL } from "@/lib/seo";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/")({
  head: () => ({
    ...pageMeta({
      title: "Hari Kiran — software engineer",
      description:
        "Hari Kiran is a software engineer building AI voice agents and computer-vision projects, with Python and GIS work on urban analysis. Projects: Aria, HelmetSpot, Urban Area Analysis.",
      path: "/",
    }),
    scripts: [
      jsonLd({
        "@graph": [
          person,
          { "@type": "WebSite", "@id": `${SITE_URL}/#website`, url: SITE_URL, name: "Hari Kiran", publisher: { "@id": `${SITE_URL}/#person` } },
          { "@type": "ProfilePage", url: SITE_URL, name: "Hari Kiran — the anatomy of a curious developer", mainEntity: { "@id": `${SITE_URL}/#person` } },
        ],
      }),
    ],
  }),
  component: Portfolio,
});

const EMAIL = "harikirantiriveedi30@gmail.com";
const GITHUB = "https://github.com/HariKiran30/";
const LINKS = {
  linkedin: "https://www.linkedin.com/in/hari-kiran-tiriveedi/",
  github: "https://github.com/HariKiran30/",
  x: "#",
};

// The cursor's comment bubble stays quiet until something has a reason to
// speak: a moment in the story, or hovering something that has a comment.
type CursorComment = { id: string; text: string; fade: boolean };
// Only one bubble speaks at a time: "figure-open" tells every other bubble
// (objects, the cutout, the cursor/phone comment) to go quiet.
const quietOthers = (id: number) => window.dispatchEvent(new CustomEvent<number>("figure-open", { detail: id }));
const say = (id: string, text: string, fade = true) => {
  quietOthers(-1);
  window.dispatchEvent(new CustomEvent<CursorComment>("cursor-comment", { detail: { id, text, fade } }));
};

// The image opens the live site; the arrow opens the code.
type Project = { number: string; title: string; image: string; tags: string[]; blurb: string; live?: string; code?: string };
const projects: Project[] = [
  { number: "01", title: "Aria", image: receptionistCover, tags: ["AI", "Voice AI"], blurb: "an AI voice receptionist that picks up the phone for you: it listens, understands what the customer needs and answers back in a natural voice, so no call goes unanswered." },
  { number: "02", title: "HelmetSpot", image: helmetCover, tags: ["AI", "Computer vision"], blurb: "a real-world vision model that watches traffic: riders with a helmet pass, riders without one get their number plate found, photographed and cropped, ready for text extraction.", code: "https://github.com/HariKiran30/VehicleNumPlateDetection-and-Text-Extraction" },
  { number: "03", title: "Urban Area Analysis", image: urbanCover, tags: ["Python", "GIS"], blurb: "what if a city could tell its own story? I used Python and GIS to uncover patterns in urban life.", code: "https://github.com/HariKiran30/Urban-Area-Analysis-using-Python-and-GIS" },
];

// The story canvas is CANVAS_VW wide and slides CANVAS_TRAVEL_VW across the
// scroll. Everything on it is placed in vw/vh, and the SVG uses a viewBox of
// (CANVAS_VW * 10) x 1000, so one vw is 10 units and one vh is 10 units.
const CANVAS_VW = 570;
const CANVAS_TRAVEL_VW = 470;

// Place something on the canvas by its vw/vh coordinates.
const at = (x: number, y: number) => ({ left: `${x}vw`, top: `${y}vh` });

// A waypoint for the thread, in vw/vh. `loop` ties a little loop-de-loop at
// that point (radius in vh; negative loops downward).
type Waypoint = [x: number, y: number, loop?: number];

// Horizontal units are ~1.8x wider on screen than vertical ones, so loops are
// narrowed to stay round rather than squashed.
const LOOP_ASPECT = 1.8;

// Where the thread finally ends: at the "see the work" button.
const BUTTON_X = 537;
const BUTTON_Y = 59;

// The big loop the habit is tied around, near the end of the story.
const LOOP_X = 474;
const LOOP_Y = 70;
const LOOP_R = 17;

// The thread is a Catmull-Rom curve through the waypoints (plus the extra
// points each loop adds), written out as cubic Béziers in viewBox units.
type Segment = [x0: number, y0: number, c1x: number, c1y: number, c2x: number, c2y: number, x1: number, y1: number];

// `scale` maps waypoint units to path units (vw/vh → viewBox is 10; pixels
// are 1), and `aspect` squeezes loops to stay round on a stretched canvas.
function threadSegments(waypoints: Waypoint[], scale = 10, aspect = LOOP_ASPECT): Segment[] {
  const pts: [number, number][] = [];
  for (const [wx, wy, loop] of waypoints) {
    const x = wx * scale;
    const y = wy * scale;
    pts.push([x, y]);
    if (loop) {
      const r = loop * scale;
      const rx = Math.abs(r) / aspect;
      pts.push([x + rx, y - r], [x, y - 2 * r], [x - rx, y - r], [x + rx * 0.5, y + r * 0.15]);
    }
  }
  const segments: Segment[] = [];
  for (let i = 0; i < pts.length - 1; i += 1) {
    const p0 = pts[i - 1] ?? pts[i]!;
    const p1 = pts[i]!;
    const p2 = pts[i + 1]!;
    const p3 = pts[i + 2] ?? p2;
    segments.push([p1[0], p1[1], p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6, p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6, p2[0], p2[1]]);
  }
  return segments;
}

function threadPath(waypoints: Waypoint[]) {
  return segmentsPath(threadSegments(waypoints));
}

function segmentsPath(segments: Segment[]) {
  const f = (n: number) => n.toFixed(1);
  let d = `M${segments[0]?.[0] ?? 0} ${segments[0]?.[1] ?? 0}`;
  for (const [, , c1x, c1y, c2x, c2y, x1, y1] of segments) d += ` C${f(c1x)} ${f(c1y)} ${f(c2x)} ${f(c2y)} ${f(x1)} ${f(y1)}`;
  return d;
}

// Points along the thread, evaluated straight from the Bézier maths, with the
// running arc length at each one. This replaces thousands of browser
// getPointAtLength calls, which froze the page for seconds on load.
type ThreadSamples = { xs: Float32Array; ys: Float32Array; lengths: Float32Array; total: number };

function sampleSegments(segments: Segment[], perSegment = 48): ThreadSamples {
  const n = segments.length * perSegment + 1;
  const xs = new Float32Array(n);
  const ys = new Float32Array(n);
  const lengths = new Float32Array(n);
  let k = 0;
  let total = 0;
  segments.forEach(([x0, y0, c1x, c1y, c2x, c2y, x1, y1], index) => {
    for (let step = index === 0 ? 0 : 1; step <= perSegment; step += 1) {
      const t = step / perSegment;
      const u = 1 - t;
      const x = u * u * u * x0 + 3 * u * u * t * c1x + 3 * u * t * t * c2x + t * t * t * x1;
      const y = u * u * u * y0 + 3 * u * u * t * c1y + 3 * u * t * t * c2y + t * t * t * y1;
      if (k > 0) total += Math.hypot(x - xs[k - 1]!, y - ys[k - 1]!);
      xs[k] = x;
      ys[k] = y;
      lengths[k] = total;
      k += 1;
    }
  });
  return { xs, ys, lengths, total };
}

// The thread leaves the tangle and loops wildly between the rabbit holes,
// smooths out through the few things that have my heart, runs straight along
// the timeline, and simply stops before the work.
const THREAD_WAYPOINTS: Waypoint[] = [
  [56.9, 19.9], [80, 58], [98, 50], [110, 44, 8], [120, 66], [132, 68], [142, 66, -6],
  [151, 56], [156, 40], [164, 29], [171, 33], [174.5, 35.6], [181, 42], [186, 62], [198, 68],
  [205, 68], [216, 50], [229, 34], [233, 50], [250, 58], [262, 70], [272, 88], [292, 54],
  [304, 48], [322, 51], [340, 52], [358, 50], [376, 46], [394, 43], [410, 46],
  [422, 60], [440, 70], [458, 71], [LOOP_X, LOOP_Y, LOOP_R], [496, 76], [514, 78], [528, 70], [BUTTON_X, BUTTON_Y],
];
const THREAD = threadPath(THREAD_WAYPOINTS);

// Sampled once, the first time anything needs points along the thread.
let threadSamples: ThreadSamples | null = null;
const getThreadSamples = () => (threadSamples ??= sampleSegments(threadSegments(THREAD_WAYPOINTS)));

// A deliberately messy scribble ball — "an almost accurate map of everything on
// my mind." It draws itself once on load before the rest of the page appears.
const TANGLE = "M412 441 C515 397 634 254 612 324 C514 323 496 516 405 384 C462 554 503 411 563 536 C550 451 352 221 429 252 C463 251 542 590 592 462 C722 444 518 320 633 498 C733 324 559 351 502 325 C451 436 535 231 665 369 C653 189 542 154 453 252 C356 135 579 427 545 447 C580 505 551 553 468 379 C518 265 542 377 549 499 C417 489 679 300 622 421 C560 362 446 473 393 465 C424 562 372 482 401 372 C511 215 515 477 398 393 C299 375 474 580 439 424 C406 450 754 502 668 389 C754 375 628 135 588 240 C647 360 527 578 489 496 C412 647 637 651 506 469 C517 579 481 408 530 253 C626 196 462 257 574 279 C588 381 649 162 652 341 C736 176 676 270 595 393 C551 502 511 179 608 312 C612 397 708 447 616 375 C736 373 748 312 627 469 C552 479 478 362 535 275 C572 284 689 483 596 461 C546 415 740 502 646 350 C568 483 705 479 578 470 C598 357 572 439 563 438 C591 259 667 301 541 295 C514 408 442 336 425 339 C477 175 577 532 566 565 C690 668 539 510 601 520 C501 495 679 640 594 488 C588 419 456 553 539 509 C654 369 727 177 651 357 C569 254 524 516 473 584 C434 629 437 615 543 528 C442 532 526 141 593 255 C601 231 606 485 639 519 C647 390 459 557 538 507 C576 518 628 307 533 264 C629 164 569 587 504 469 C613 399 567 642 617 482 C541 668 630 423 525 561 C455 646 384 347 449 499 C539 470 700 212 622 354 C596 424 286 189 397 302 C446 458 674 337 547 482 C549 579 634 356 633 287 C549 135 414 322 520 498 C534 503 529 135 511 184 C425 135 660 668 568 590 C683 437 488 449 606 279 C596 379 420 421 467 434 C471 407 689 259 661 443 C716 574 443 556 529 573 C594 538 432 461 514 588 C517 405 556 436 450 322 C505 459 612 520 577 556 C604 558 721 555 590 440 C525 596 458 425 392 320 C477 284 564 456 457 313 C510 414 656 303 584 339 C645 177 559 393 602 405 C470 350 507 466 470 418 C398 587 607 453 562 514 C605 541 471 310 462 352 C597 406 484 646 429 547 C559 367 672 461 640 371 C574 334 357 135 479 238 C445 135 484 601 551 447 C565 450 754 442 661 416 C754 468 560 135 476 191 C502 289 516 578 638 416 C547 405 304 412 394 413 C423 246 578 558 458 588 C465 625 583 385 619 466 C661 489 450 271 508 189 C453 135 441 135 510 212 C417 308 529 344 558 194 C625 135 578 668 446 536 C331 668 614 267 632 276 C754 178 412 653 405 488 C465 476 724 388 594 268 C622 135 486 278 453 295 C373 135 426 166 418 308 C403 372 613 387 625 476 C647 446 734 396 660 384 C754 555 570 156 507 255 C403 404 586 275 509 227 C471 141 443 489 393 465 C418 515 700 369 632 486 C564 668 746 567 634 424 C510 258 381 378 443 406 C476 256 497 135 486 246 C374 313 426 307 413 257 C379 248 440 397 518 456 C584 584 366 418 481 562 C565 608 613 381 540 489 C520 398 704 245 621 295 C662 479 342 484 389 465 C455 624 444 499 463 549 C354 668 438 372 552 530 C569 524 619 135 569 199";
// Ants marching along the thread: head, thorax, abdomen, then a gap. One
// cycle is 34 units, matching the march keyframes in styles.css.
const ANTS_DASH = "0 5.5 0 5.5 3 20";

function Portfolio() {
  const storyRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLDivElement>(null);
  const listeners = useRef(new Set<(progress: number) => void>());
  const [noteRevealed, setNoteRevealed] = useState(false);
  const [scrollReady, setScrollReady] = useState(false);
  // The thread that runs from my feet down into the map of my mind, measured by
  // the hero and drawn in two halves: one in the hero, one at the top of the map.
  const [link, setLink] = useState<MindLinkGeometry | null>(null);
  const [linkDrawn, setLinkDrawn] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  // The header floats over the hero's first screen and the story, but takes the
  // page colour while the hero scrolls away beneath it and from the work section
  // on, so the links never sit on top of text or project images.
  const [solidHeader, setSolidHeader] = useState(false);
  useEffect(() => {
    const check = () => {
      const brain = document.getElementById("brain");
      const work = document.getElementById("work");
      if (!brain || !work) return;
      const y = window.scrollY;
      setSolidHeader((y > 8 && y < brain.offsetTop - 80) || y >= work.offsetTop - 80);
    };
    check();
    window.addEventListener("scroll", check, { passive: true });
    window.addEventListener("resize", check);
    return () => {
      window.removeEventListener("scroll", check);
      window.removeEventListener("resize", check);
    };
  }, []);

  // The page opens on the front screen, so there is nothing to wait for: the
  // header and the cursor's comments are ready straight away, and on laptops the
  // map of my mind starts drawing itself and my photo arrives with it.
  useEffect(() => {
    setScrollReady(true);
    if (window.innerWidth >= 768) setNoteRevealed(true);
    const greet = window.setTimeout(() => {
      if (window.scrollY < window.innerHeight * 0.5) say("intro", "hey there, Hari here.");
    }, 2400);
    return () => window.clearTimeout(greet);
  }, []);

  // On phones the map of my mind sits below the hero, so it draws itself the
  // first time it scrolls into view.
  useEffect(() => {
    const section = storyRef.current;
    if (!section || window.innerWidth >= 768) return;
    const watch = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return;
        setNoteRevealed(true);
        watch.disconnect();
      },
      { rootMargin: "0px 0px -30% 0px" },
    );
    watch.observe(section);
    return () => watch.disconnect();
  }, []);

  // One animation-frame loop runs the whole story. It eases toward the scroll
  // position, so wheel steps become a glide, and then moves the canvas, draws
  // the thread and reveals whatever the thread has reached — all directly on
  // the DOM, without asking React to re-render the page every frame.
  useEffect(() => {
    let frame = 0;
    let current = -1;
    const spoken = new Set<string>();
    const tick = () => {
      const section = storyRef.current;
      const canvas = canvasRef.current;
      if (section) {
        const distance = section.offsetHeight - window.innerHeight;
        const target = Math.min(1, Math.max(0, (window.scrollY - section.offsetTop) / Math.max(distance, 1)));
        const next = current < 0 || Math.abs(target - current) < 0.00005 ? target : current + (target - current) * SCROLL_EASE;
        if (next !== current) {
          current = next;
          if (canvas && window.innerWidth >= 768) {
            canvas.style.transform = `translate3d(-${current * CANVAS_TRAVEL_VW}vw,0,0)`;
            const tip = current * CANVAS_TRAVEL_VW + TIP_SCREEN_ANCHOR * 100;
            const edge = current * CANVAS_TRAVEL_VW + 100 - REVEAL_INSET;
            canvas.querySelectorAll<HTMLElement>("[data-at]").forEach((el) => {
              // Most things reveal as they enter the screen; "thread" ones wait
              // for the thread itself (the loop's steps, the story comments).
              const shown = (el.dataset["mode"] === "thread" ? tip : edge) >= Number(el.dataset["at"]);
              el.toggleAttribute("data-shown", shown);
              // Story comments are said once, the first time the thread arrives.
              const line = el.dataset["say"];
              if (shown && line && !spoken.has(line)) {
                spoken.add(line);
                say(`story:${line}`, line);
              }
            });
          }
          listeners.current.forEach((listen) => listen(current));
        }
      }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, []);

  const subscribe = (listen: (progress: number) => void) => {
    listeners.current.add(listen);
    return () => {
      listeners.current.delete(listen);
    };
  };

  const go = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
    setMenuOpen(false);
  };
  const goTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
    setMenuOpen(false);
  };

  return (
    <main>
      <header className={cn("fixed inset-x-0 top-0 z-50 grid grid-cols-[minmax(0,1fr)_auto] items-center px-5 py-5 transition-opacity duration-700 sm:px-8 sm:py-7", solidHeader ? "bg-background" : "bg-transparent", scrollReady ? "opacity-100" : "pointer-events-none opacity-0")}>
        <button aria-label="Back to introduction" onClick={goTop} className="w-fit bg-transparent font-serif text-3xl font-medium">
          Hari
        </button>
        <nav className="hidden items-center gap-7 text-sm font-medium md:flex" aria-label="Main navigation">
          <button onClick={goTop} className="story-link bg-transparent">brain</button>
          <button onClick={() => go("work")} className="story-link bg-transparent">work</button>
          <a href={LINKS.linkedin} target="_blank" rel="noreferrer" className="story-link" data-cursor="the professional version.">linkedin</a>
          <button onClick={() => go("contact")} className="rounded-full bg-foreground px-4 py-2 text-background transition-colors hover:bg-foreground/85" data-cursor="say hello?">let's talk</button>
        </nav>
        <button className="relative h-10 w-10 md:hidden" aria-label={menuOpen ? "Close menu" : "Open menu"} onClick={() => setMenuOpen((open) => !open)}>
          <span className={cn("absolute left-1/2 top-1/2 h-[2px] w-7 -translate-x-1/2 rounded-full bg-foreground transition-all duration-300", menuOpen ? "rotate-45" : "-translate-y-[5px]")} />
          <span className={cn("absolute left-1/2 top-1/2 h-[2px] w-7 -translate-x-1/2 rounded-full bg-foreground transition-all duration-300", menuOpen ? "-rotate-45" : "translate-y-[4px]")} />
        </button>
        {menuOpen && (
          <nav className="absolute inset-x-4 top-16 grid gap-1 border border-border bg-background p-3 text-lg shadow-xl md:hidden">
            <button onClick={() => go("brain")} className="p-3 text-left">brain</button>
            <button onClick={() => go("work")} className="p-3 text-left">work</button>
            <a href={LINKS.linkedin} target="_blank" rel="noreferrer" className="p-3">linkedin</a>
            <button onClick={() => go("contact")} className="p-3 text-left">let's talk</button>
          </nav>
        )}
      </header>

      {/* phones: the hero is the first screen of the page */}
      <PhoneHero onLink={setLink} onReached={setLinkDrawn} onMap={() => go("brain")} />

      <section id="brain" ref={storyRef} className="relative md:h-[720vh]">
        <MindLink link={link} drawn={linkDrawn} />
        <div className="sticky top-0 hidden h-screen overflow-hidden md:block">
          <div ref={canvasRef} className="relative h-full will-change-transform" style={{ width: `${CANVAS_VW}vw` }}>
            <StringLine subscribe={subscribe} ready={noteRevealed} />
            <div className="absolute inset-0 z-10">
              <FrontScene revealed={noteRevealed} />
              <TinkerScene />
              <HeartScene />
              <TimelineScene />
              <ApparentlyScene />
              <EnoughScene onWork={() => go("work")} />
            </div>
          </div>
        </div>
        <MobileStory ready={noteRevealed} onWork={() => go("work")} />
      </section>

      <Works />
      <Closing />
      <CuriousCursor visible={scrollReady} />
      <PhoneComment />
    </main>
  );
}

// While scrolling, the string's tip is anchored to ~55% of the viewport width,
// so the freshly drawn thread always stays on screen instead of lagging behind.
const TIP_SCREEN_ANCHOR = 0.55;
// How quickly the story catches up with the scrollbar each frame (0–1).
const SCROLL_EASE = 0.085;
// Content sharpens in as it enters from the right edge: it's revealed once
// its x is this far (vw) inside the screen, so it's clear by the time you read it.
const REVEAL_INSET = 4;

type Subscribe = (listen: (progress: number) => void) => () => void;

function StringLine({ subscribe, ready }: { subscribe: Subscribe; ready: boolean }) {
  const pathRef = useRef<SVGPathElement>(null);
  const tipRef = useRef<SVGCircleElement>(null);

  useEffect(() => {
    const path = pathRef.current;
    const tip = tipRef.current;
    if (!path || !tip) return;
    const { xs, ys, lengths, total } = getThreadSamples();
    const count = xs.length - 1;

    const draw = (progress: number) => {
    // Where the tip should sit: viewport's left edge (in viewBox units) plus
    // 55% of the visible width (1000 units).
    // Over the last stretch the tip runs ahead of its anchor, so the thread
    // reaches the button at the very end instead of stopping mid-screen.
    const catchUp = Math.max(0, (progress - 0.9) / 0.1) * 150;
    const targetX = progress * CANVAS_TRAVEL_VW * 10 + TIP_SCREEN_ANCHOR * 1000 + catchUp;
    let i = 0;
    while (i < count && (xs[i] ?? 0) < targetX) i += 1;
    const length = lengths[i] ?? total;

    path.style.strokeDashoffset = `${1 - length / total}`;
    tip.setAttribute("cx", `${xs[i]}`);
    tip.setAttribute("cy", `${ys[i]}`);
    tip.style.opacity = length <= 0 || length >= total * 0.999 ? "0" : "1";
    };
    draw(0);
    return subscribe(draw);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <svg aria-hidden="true" className="pointer-events-none absolute inset-0 h-full w-full overflow-visible" viewBox={`0 0 ${CANVAS_VW * 10} 1000`} preserveAspectRatio="none">
      {/* The scroll reveals the trail through this mask; the ants march inside it. */}
      <mask id="ant-trail-desktop" maskUnits="userSpaceOnUse" x="0" y="0" width={CANVAS_VW * 10} height="1000">
        <path ref={pathRef} pathLength="1" style={{ strokeDashoffset: 1 }} d={THREAD} fill="none" stroke="white" strokeWidth="16" strokeLinecap="round" strokeLinejoin="round" strokeDasharray="1" />
      </mask>
      <path className="animate-march" mask="url(#ant-trail-desktop)" d={THREAD} fill="none" stroke="currentColor" strokeWidth="4.5" strokeLinecap="round" strokeDasharray={ANTS_DASH} />
      <path className="animate-draw-string" style={{ animationDuration: "2.6s", animationPlayState: ready ? "running" : "paused" }} pathLength="1" strokeDasharray="1" d={TANGLE} fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
      {/* The lead ant's prize: a grain of sugar. */}
      <circle ref={tipRef} r="6" cx="569" cy="199" style={{ opacity: 0 }} className="fill-background stroke-foreground" strokeWidth="2" />
    </svg>
  );
}

// Where the thread leaves me — the top of my head — in vw/vh of the front
// screen. The photo is pinned so that point lands exactly here.
const HAND_X = 14;
const HAND_Y = 15;
// Where the thread leaves the photo, the tip of the pen, as a % of the image.
const PEN_X = 17.6;
// The photo is shown a touch taller and narrower than it was cut (1134×1387,
// ratio 0.818): ~6% taller and ~5% slimmer, so ratio ≈ 0.77.
const PHOTO_ASPECT = 0.77;
const PHOTO_H = "min(80vh, 35vw)";
const PEN_Y = 2.1;

// Fade and sharpen something in, merged with its own classes and style.
const arrive = (on: boolean, delay: string, className: string, style?: CSSProperties) => ({
  className: cn(className, "transition-all duration-700", on ? "translate-y-0 opacity-100 blur-0" : "translate-y-3 opacity-0 blur-sm"),
  style: { ...style, transitionDelay: on ? delay : "0s" },
});

// The thread out of my head and into the tangle's loose end, in vw/vh of the
// front screen. It arcs over the top of the tangle and drops in from the left.
const HEAD_THREAD = threadPath([[HAND_X, HAND_Y - 0.4], [HAND_X + 7, 9], [33, 6.5], [45, 9], [52, 14.5], [56.9, 19.9]]);

// The front screen on laptops: me, the map of my mind, and what this is, all
// in one view, joined by a thread running out of my head into the tangle. It
// plays in order: the tangle draws, the words arrive, then I do, then the thread.
function FrontScene({ revealed }: { revealed: boolean }) {
  const [step, setStep] = useState(0);
  useEffect(() => {
    if (!revealed) return;
    const timers = [500, 900, 1900].map((delay, index) => window.setTimeout(() => setStep(index + 1), delay));
    return () => timers.forEach((timer) => window.clearTimeout(timer));
  }, [revealed]);

  return (
    <div className="absolute left-0 top-0 h-full w-screen">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-10">
        <svg viewBox="0 0 1000 1000" preserveAspectRatio="none" className="absolute inset-0 h-full w-full overflow-visible">
          <MindLinkPath d={HEAD_THREAD} drawn={step >= 3} />
        </svg>
        {/* little sparks where the thread leaves my head */}
        <svg viewBox="0 0 40 40" className={cn("absolute h-14 w-14 transition-all duration-500", step >= 3 ? "scale-100 opacity-100" : "scale-50 opacity-0")} style={{ left: `calc(${HAND_X}vw + 0.4rem)`, top: `calc(${HAND_Y}vh - 3.4rem)` }}>
          <path d="M9 4 L11 15 M23 7 L18 17 M33 17 L23 21" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        </svg>
        <MeCutout visible={step >= 2} />
      </div>

      <div {...arrive(step >= 1, "0s", "absolute bottom-[9vh] max-lg:bottom-[24vh]", { left: "36vw" })}>
        <h1 className="text-[clamp(2rem,4.3vw,5.2rem)] font-semibold leading-[0.95]">
          the anatomy of a
          <br />
          <span className="font-serif italic">curious developer.</span>
        </h1>
      </div>
      <div {...arrive(step >= 2, "0s", "absolute left-[72vw] top-[20vh] flex max-w-60 origin-bottom-left items-start gap-2 text-base text-foreground/70")}>
        <svg aria-hidden="true" viewBox="0 0 40 30" className="mt-1 h-6 w-8 shrink-0"><path d="M38 4 C24 6 12 14 4 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" /><path d="M4 24 L13 22 M4 24 L7 15" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" /></svg>
        <span>an almost accurate map of everything on my mind.</span>
      </div>
    </div>
  );
}

// A piece of text pinned to the canvas.
// `at` is the canvas x (in vw) the thread must reach before a `.reveal` note shows.
function Note({ x, y, className, at: revealAt, children }: { x: number; y: number; className?: string; at?: number; children: ReactNode }) {
  return <div className={cn("absolute", className)} style={at(x, y)} data-at={revealAt}>{children}</div>;
}

// i tinker with a lot of stuff — a quiet line in the middle, the objects
// scattered around it, and the thread looping between them.
function TinkerScene() {
  return (
    <div>
      <span hidden data-mode="thread" data-at={112} data-say="careful. rabbit holes ahead." />
      <Note x={120} y={42} className="reveal w-[38vw] text-center" at={122}>
        <p className="text-lg text-muted-foreground">i tinker with a lot of stuff.</p>
        <h2 className="whitespace-nowrap font-serif text-6xl leading-tight">a jack of all trades</h2>
        <p className="mt-2 text-lg text-muted-foreground">what a cool way to say i fall down rabbit holes.</p>
      </Note>
      <Object src={laptop} alt="a laptop covered in stickers" label="this is where most things begin." style={at(106, 19)} size="sm" delay="0s" />
      <Object src={camera} alt="an instant camera" label="i like keeping little pieces of time." style={at(104, 60)} size="sm" delay=".6s" />
      <Object src={kalari} alt="Hari in a kalari stance, one arm raised" label="kalari. balance, the hard way." style={at(124, 64)} size="md" delay="1.2s" />
      <Object src={keys} alt="a set of keycaps" label="one more idea. just one." style={at(136, 18)} size="sm" delay=".3s" />
      <Object src={badminton} alt="a badminton racket and shuttle" label="let's do a match?" style={at(150, 68)} size="sm" delay="1.5s" />
      <Object src={cricket} alt="a cricket bat and ball" label="or a quick game of cricket?" style={at(162, 70)} size="sm" delay="1.1s" />
      <Climber />
    </div>
  );
}

// The stretch of thread the climber can travel along, in vw.
const CLIMB_FROM = 157;
// Down the slope past the heading, all the way to the web3 globe.
const CLIMB_TO = 197;
// How close (vh) the pointer must be to the thread for her to follow it.
const CLIMB_REACH = 14;
const CLIMB_START = 174.5;
// Where her hands are inside the image, as a fraction of its box.
const GRIP_X = 0.57;
const GRIP_Y = 0.2;
const CLIMBER_W = 9;
const CLIMBER_H = 18;

// Points on the thread between two x positions, as (x, y) pairs in vw/vh.
function sampleThread(from: number, to: number) {
  const { xs: allX, ys: allY } = getThreadSamples();
  const xs: number[] = [];
  const ys: number[] = [];
  for (let i = 0; i < allX.length; i += 1) {
    const x = allX[i]! / 10;
    if (x >= from - 1 && x <= to + 1) {
      xs.push(x);
      ys.push(allY[i]! / 10);
    }
  }
  return { xs, ys };
}

// The climber hangs from the thread itself and swings gently from her grip.
// Move the pointer along the thread and she climbs after it, hand over hand —
// tilting with the slope — as far as the web3 globe. It listens to the whole
// window rather than a hit box, so it never blocks the heading or the globe.
function Climber() {
  const originRef = useRef<HTMLDivElement>(null);
  const samples = useRef<{ xs: number[]; ys: number[] } | null>(null);
  const target = useRef(CLIMB_START);
  const current = useRef(CLIMB_START);
  const frame = useRef(0);
  const [pose, setPose] = useState({ x: CLIMB_START, y: 35.6, angle: 0, reach: 0 });

  const yAt = (x: number) => {
    const s = samples.current;
    if (!s || s.xs.length === 0) return 35.6;
    let i = 0;
    while (i < s.xs.length - 1 && (s.xs[i + 1] ?? 0) < x) i += 1;
    return s.ys[i] ?? 35.6;
  };

  const place = (x: number, reach: number) => {
    const y = yAt(x);
    // Slope in screen pixels, so the tilt matches what you see.
    const dy = (yAt(x + 0.5) - yAt(x - 0.5)) * window.innerHeight;
    const dx = window.innerWidth;
    // Follow the slope, but not so far she's lying flat on the steep drop.
    const angle = Math.max(-28, Math.min(28, ((Math.atan2(dy, dx) * 180) / Math.PI) * 0.6));
    setPose({ x, y, angle, reach });
  };

  useEffect(() => {
    samples.current = sampleThread(CLIMB_FROM, CLIMB_TO);
    place(CLIMB_START, 0);
    // The origin div sits at CLIMB_FROM on the canvas, so its left edge maps
    // the pointer into canvas vw; the canvas is viewport-tall, so y is just vh.
    const follow = (event: PointerEvent) => {
      const origin = originRef.current;
      if (!origin) return;
      const x = CLIMB_FROM + ((event.clientX - origin.getBoundingClientRect().left) / window.innerWidth) * 100;
      const y = (event.clientY / window.innerHeight) * 100;
      if (x < CLIMB_FROM - 2 || x > CLIMB_TO + 2 || Math.abs(y - yAt(Math.min(CLIMB_TO, Math.max(CLIMB_FROM, x)))) > CLIMB_REACH) return;
      target.current = Math.min(CLIMB_TO, Math.max(CLIMB_FROM, x));
      if (!frame.current) frame.current = requestAnimationFrame(climb);
    };
    window.addEventListener("pointermove", follow, { passive: true });
    return () => {
      window.removeEventListener("pointermove", follow);
      cancelAnimationFrame(frame.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Move a little each frame, like pulling along the thread, not teleporting.
  const climb = () => {
    const gap = target.current - current.current;
    if (Math.abs(gap) < 0.05) {
      place(current.current, 0);
      frame.current = 0;
      return;
    }
    current.current += Math.sign(gap) * Math.min(Math.abs(gap), 0.12);
    place(current.current, Math.sin(current.current * 3));
    frame.current = requestAnimationFrame(climb);
  };

  return (
    <div ref={originRef} className="pointer-events-none absolute" style={at(CLIMB_FROM, 22)}>
      <div
        className="pointer-events-auto absolute"
        style={{
          left: `${pose.x - CLIMB_FROM - GRIP_X * CLIMBER_W}vw`,
          top: `${pose.y - 22 - GRIP_Y * CLIMBER_H}vh`,
          width: `${CLIMBER_W}vw`,
          height: `${CLIMBER_H}vh`,
          transformOrigin: `${GRIP_X * 100}% ${GRIP_Y * 100}%`,
          // While climbing she rocks side to side with each hand-over-hand pull.
          transform: `rotate(${pose.angle + pose.reach * 7}deg) translateY(${Math.abs(pose.reach) * -0.6}vh)`,
        }}
      >
        <div className={cn("h-full w-full", pose.reach === 0 && "animate-hang")}>
          <Figure src={climber} alt="someone hanging from the thread" label="apparently i like climbing things." size="fill" still labelStyle={{ rotate: `${-(pose.angle + pose.reach * 7)}deg` }} />
        </div>
      </div>
    </div>
  );
}

const heart = [
  { src: globe, alt: "a globe wrapped in orbits", x: 200, y: 56, title: "web dev & game dev came first.", body: "got curious about building things people can click, and worlds they can play.", label: "yes, i'm still here." },
  { src: headphones, alt: "a pair of headphones", x: 224, y: 22, title: "turns out, i like people too.", body: "explaining things is pretty fun too.", label: "docs, talks, demos, communities." },
  { src: brain, alt: "a brain", x: 260, y: 60, title: "and now, AI.", body: "half engineer. half “what if?”", label: "still trying to understand this thing." },
];

// but few things have my heart — each one an object with a big line and a
// quiet one beside it, and the thread running calmly between the objects.
function HeartScene() {
  return (
    <div>
      <span hidden data-mode="thread" data-at={184} data-say="okay, the soft part." />
      <Note x={181} y={18} className="reveal w-[22rem]" at={182}><h2 className="font-serif text-6xl leading-none">but few things have my heart.</h2></Note>
      {heart.map((h, index) => (
        <Note key={h.title} x={h.x} y={h.y} className="reveal flex items-center gap-5" at={h.x + 2}>
          <Figure src={h.src} alt={h.alt} label={h.label} delay={`${index * 0.5}s`} />
          <div className="w-64">
            <p className="font-serif text-4xl leading-tight">{h.title}</p>
            <p className="mt-2 text-muted-foreground">{h.body}</p>
          </div>
        </Note>
      ))}
    </div>
  );
}

// One beat at a time, told like a story: a short line that moves it forward,
// the detail underneath, and a year (or the subject, where there's no one year).
const timeline = [
  { year: "2020", title: "met computer science.", line: "my first real look at tech. i had a lot of questions." },
  { year: "data science", title: "found patterns.", line: "data had stories in it, and i wanted to read them." },
  { year: "web dev", title: "built for the web.", line: "turning ideas into things people can open and click." },
  { year: "game dev", title: "made it playful.", line: "worlds with their own rules, and i get to write them." },
  { year: "2024", title: "graduated in CSE.", line: "got the degree. kept the curiosity." },
  { year: "now", title: "then, AI happened.", line: "exploring what it can do, by building with it." },
];
const TIMELINE_FROM = 304;
const TIMELINE_STEP = 18;
const STEM = 11;

// The thread curves gently through the years. Each year hangs off it on a thin
// stem — alternating above and below — and only appears once the thread
// arrives. Underneath, what all of it keeps adding up to.
function TimelineScene() {
  const [ys, setYs] = useState<number[] | null>(null);

  // Hang each stem from exactly where the thread passes.
  useEffect(() => {
    const { xs, ys: samples } = sampleThread(TIMELINE_FROM - 2, TIMELINE_FROM + TIMELINE_STEP * timeline.length);
    setYs(timeline.map((_, index) => {
      const x = TIMELINE_FROM + index * TIMELINE_STEP;
      let k = 0;
      while (k < xs.length - 1 && (xs[k + 1] ?? 0) < x) k += 1;
      return samples[k] ?? 50;
    }));
  }, []);

  return (
    <div>
      <span hidden data-mode="thread" data-at={306} data-say="the short version. very short." />
      {ys && timeline.map((stop, index) => {
        const x = TIMELINE_FROM + index * TIMELINE_STEP;
        const y = ys[index] ?? 50;
        const up = index % 2 === 1;
        return (
          <div key={stop.year + stop.title} className="reveal" data-at={x}>
            <span className="absolute w-px bg-muted-foreground/60" style={{ left: `${x}vw`, top: `${up ? y - STEM : y}vh`, height: `${STEM}vh` }} />
            <span className="absolute h-2 w-2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-muted-foreground" style={{ left: `calc(${x}vw + 0.5px)`, top: `${up ? y - STEM : y + STEM}vh` }} />
            <Note x={x} y={up ? y - STEM - 2 : y + STEM + 2} className={cn("w-64 -translate-x-1/2 text-center leading-snug", up && "-translate-y-full")}>
              <p className="text-lg">{stop.title}</p>
              <p className="text-muted-foreground">{stop.line}</p>
              <p className="mt-1 text-sm text-muted-foreground/80">{stop.year}</p>
            </Note>
          </div>
        );
      })}
      {/* Each phrase fades in as the thread passes over it, like the years. */}
      <Note x={302} y={84} className="reveal" at={302}><p className="whitespace-nowrap font-serif text-5xl">somehow, <span className="text-muted-foreground">i keep ending up...</span></p></Note>
      <Note x={346} y={84} className="reveal" at={346}><p className="whitespace-nowrap font-serif text-5xl"><span className="text-muted-foreground">taking</span> ownership.</p></Note>
      <Note x={380} y={83} className="reveal w-[25rem] text-lg leading-snug" at={380}>
        <p>most things i got curious about, i ended up building.</p>
        <p className="text-muted-foreground">most things i built, i ended up looking after.</p>
      </Note>
    </div>
  );
}

// The habit that keeps repeating, told as a cycle: the thread ties one big
// loop beside the line, and the four steps sit around it in the order the
// thread draws them — bottom, right, top, left — with "repeat." in the middle.
const LOOP_RX = LOOP_R / LOOP_ASPECT;
const habit = [
  { step: "notice it.", x: LOOP_X, y: LOOP_Y, place: "below" },
  { step: "understand it.", x: LOOP_X + LOOP_RX, y: LOOP_Y - LOOP_R, place: "right" },
  { step: "build it.", x: LOOP_X, y: LOOP_Y - 2 * LOOP_R, place: "above" },
  { step: "hand it over.", x: LOOP_X - LOOP_RX, y: LOOP_Y - LOOP_R, place: "left" },
] as const;

const habitLabel = {
  below: "-translate-x-1/2 translate-y-4",
  right: "translate-x-5 -translate-y-1/2",
  above: "-translate-x-1/2 -translate-y-[calc(100%+1rem)]",
  left: "-translate-x-[calc(100%+1.25rem)] -translate-y-1/2",
};

function ApparentlyScene() {
  // The loop is drawn in one go once the thread reaches it, so its steps
  // arrive one after another, in drawing order.
  const looped = LOOP_X + LOOP_RX + 1;
  return (
    <div>
      <span hidden data-mode="thread" data-at={looped} data-say="yes, it's a loop. i'm aware." />
      <Note x={428} y={22} className="reveal w-[32rem]" at={428}>
        <p className="font-serif text-6xl leading-[1.05]">apparently, <span className="text-muted-foreground">i don't know how to leave things alone.</span></p>
      </Note>
      {habit.map(({ step, x, y, place }, index) => (
        <div key={step} className="reveal" data-mode="thread" data-at={looped} style={{ "--reveal-delay": `${index * 0.25}s` } as CSSProperties}>
          <span className="absolute h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full bg-foreground" style={at(x, y)} />
          <p className={cn("absolute whitespace-nowrap text-lg", habitLabel[place])} style={at(x, y)}>{step}</p>
        </div>
      ))}
      <p className="reveal absolute -translate-x-1/2 -translate-y-1/2 font-serif text-4xl italic" data-mode="thread" data-at={looped} style={{ ...at(LOOP_X, LOOP_Y - LOOP_R), "--reveal-delay": "1s" } as CSSProperties}>repeat.</p>
    </div>
  );
}

// The thread stops. Whitespace. Then the turn into the work.
function EnoughScene({ onWork }: { onWork: () => void }) {
  // The button is pinned to the thread's end point (its left edge, halfway
  // down), so the thread meets it on every screen size; the words sit above.
  return (
    <>
      <span hidden data-mode="thread" data-at={BUTTON_X - 8} data-say="go on. it's the good part." />
      <Note x={BUTTON_X + 4.6} y={BUTTON_Y - 6} className="reveal w-[46vw] -translate-x-1/2 -translate-y-full text-center" at={BUTTON_X - 14}>
        <p className="text-lg text-muted-foreground">enough autobiography.</p>
        <h2 className="mt-3 font-serif text-6xl">let's look at what came out of it.</h2>
      </Note>
      <div className="absolute -translate-y-1/2" style={at(BUTTON_X, BUTTON_Y)}>
        <Button variant="ink" onClick={onWork} data-cursor="show me the work ↓">see the work <ArrowDown className="ml-2 h-4 w-4" /></Button>
      </div>
    </>
  );
}

const figureSizes = { fill: "h-full w-full", sm: "h-36 w-36 lg:h-44 lg:w-44", md: "h-44 w-44 lg:h-56 lg:w-56", lg: "h-52 w-52 lg:h-64 lg:w-64" };

// Each object keeps its own little confession. It types itself out on hover and
// springs back into hiding the moment the cursor leaves. The object tilts toward
// the pointer and floats above a soft ground shadow so it reads as 3D.
function Figure({ src, alt, label, className, delay, size = "md", still = false, hang = false, labelBelow = false, labelStyle }: { src: string; alt: string; label?: string | undefined; className?: string; delay?: string; size?: keyof typeof figureSizes | undefined; still?: boolean; hang?: boolean; labelBelow?: boolean | undefined; labelStyle?: CSSProperties }) {
  const [hovered, setHovered] = useState(false);
  const [typed, setTyped] = useState("");
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  // On phones, objects near an edge open their bubble toward the middle of
  // the screen instead of centred, so the words never run off-screen.
  const [align, setAlign] = useState<"center" | "left" | "right">("center");
  const hideTimer = useRef(0);

  const open = (el: HTMLElement) => {
    quietOthers(id.current);
    setHovered(true);
    if (window.innerWidth >= 768) return;
    const r = el.getBoundingClientRect();
    const middle = r.left + r.width / 2;
    setAlign(middle < 140 ? "left" : middle > window.innerWidth - 140 ? "right" : "center");
  };

  useEffect(() => () => window.clearTimeout(hideTimer.current), []);

  // Only one confession at a time: opening this one closes any other.
  const id = useRef(Math.random());
  useEffect(() => {
    const close = (e: Event) => {
      if ((e as CustomEvent<number>).detail !== id.current) setHovered(false);
    };
    window.addEventListener("figure-open", close);
    return () => window.removeEventListener("figure-open", close);
  }, []);

  // A tap anywhere else closes the confession.
  const rootRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!hovered) return;
    const away = (e: PointerEvent) => {
      if (e.pointerType === "touch" && !rootRef.current?.contains(e.target as Node)) setHovered(false);
    };
    window.addEventListener("pointerdown", away);
    return () => window.removeEventListener("pointerdown", away);
  }, [hovered]);

  useEffect(() => {
    if (!hovered || !label) {
      setTyped("");
      return;
    }
    let index = 0;
    const timer = window.setInterval(() => {
      index += 1;
      setTyped(label.slice(0, index));
      if (index >= label.length) window.clearInterval(timer);
    }, 26);
    return () => window.clearInterval(timer);
  }, [hovered, label]);

  return (
    <div
      ref={rootRef}
      className={cn("relative shrink-0 [perspective:900px]", figureSizes[size], className)}
      onPointerEnter={(e) => {
        if (e.pointerType !== "touch") open(e.currentTarget);
      }}
      // A tap opens the confession and keeps it up for a moment; a touch
      // "leaves" as soon as the finger lifts, so it can't rely on hover.
      onPointerDown={(e) => {
        if (e.pointerType !== "touch") return;
        open(e.currentTarget);
        window.clearTimeout(hideTimer.current);
        hideTimer.current = window.setTimeout(() => setHovered(false), 2500);
      }}
      onPointerMove={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        setTilt({ x: ((e.clientX - r.left) / r.width - 0.5) * 2, y: ((e.clientY - r.top) / r.height - 0.5) * 2 });
      }}
      onPointerLeave={(e) => {
        if (e.pointerType === "touch") return;
        setHovered(false);
        setTilt({ x: 0, y: 0 });
      }}
    >
      <div aria-hidden="true" className="absolute bottom-[6%] left-1/2 h-4 w-1/2 rounded-[50%] bg-foreground/20 blur-md transition-all duration-500" style={{ transform: `translateX(-50%) scale(${hovered ? 0.8 : 1})`, opacity: hovered ? 0.6 : 1 }} />
      <div className={cn("h-full w-full", hang ? "animate-hang" : !still && "animate-float-object")} style={{ animationDelay: delay }}>
        <img
          src={src}
          alt={alt}
          decoding="async"
          draggable={false}
          onContextMenu={(e) => e.preventDefault()}
          style={{ transform: `rotateY(${tilt.x * 16}deg) rotateX(${-tilt.y * 14}deg) scale(${hovered ? 1.08 : 1}) translateZ(0)`, transitionTimingFunction: "cubic-bezier(.34,1.56,.64,1)" }}
          className="h-full w-full select-none object-contain transition-transform duration-500"
        />
      </div>
      {label && (
        <div
          aria-hidden="true"
          style={{ transitionTimingFunction: "cubic-bezier(.34,1.56,.64,1)", ...labelStyle }}
          className={cn(
            "pointer-events-none absolute z-40 w-max max-w-[min(16rem,calc(100vw-2rem))] whitespace-pre-line",
            align === "left" ? "left-0" : align === "right" ? "right-0" : "left-1/2 -translate-x-1/2",
            labelBelow ? "top-[calc(100%+4px)] rounded-[5px_18px_18px_18px]" : align === "right" ? "bottom-[calc(100%+4px)] rounded-[18px_18px_5px_18px]" : "bottom-[calc(100%+4px)] rounded-[18px_18px_18px_5px]",
            " border border-cursor-border bg-cursor px-4 py-2 text-sm text-cursor-foreground shadow-lg transition-all duration-300",
            hovered ? "translate-y-0 scale-100 opacity-100" : cn(labelBelow ? "-translate-y-3" : "translate-y-3", "scale-90 opacity-0"),
          )}
        >
          {typed}
          <span className="animate-pulse">|</span>
        </div>
      )}
    </div>
  );
}

function Object({ src, alt, label, style, delay, size, labelBelow }: { src: string; alt: string; label?: string | undefined; style: CSSProperties; delay: string; size?: keyof typeof figureSizes; labelBelow?: boolean }) {
  return <div className="absolute" style={style}><Figure src={src} alt={alt} label={label} delay={delay} size={size} labelBelow={labelBelow} /></div>;
}

// ---------------------------------------------------------------------------
// Mobile: the same story told vertically. The thread falls from the tangle and
// weaves down the page between the objects, the years hang off it on little
// stems, and it ties the habit loop before ending at the work button. Anchor
// points are read from the laid-out page, so the thread fits any phone.

// Radius (px) of the habit loop on mobile.
const MOBILE_LOOP = 70;

// An object pinned in a mobile block, with the thread passing through its middle.
function MobileObject({ src, alt, label, style, delay, size = "sm" }: { src: string; alt: string; label: string; style: CSSProperties; delay: string; size?: keyof typeof figureSizes }) {
  return (
    <div className="absolute" style={style}>
      <Figure src={src} alt={alt} label={label} size={size} delay={delay} />
      <span data-anchor className="absolute left-1/2 top-1/2" />
    </div>
  );
}

// An invisible point the thread must pass through, placed within its block.
function Anchor({ x, y, loop }: { x: string; y: number | string; loop?: number }) {
  return <span data-anchor={loop ?? ""} className="absolute" style={{ left: x, top: y }} />;
}

// The climber's stretch of thread on mobile: it runs from left to right
// between these heights (px within the tinker block).
const CLIMB_Y0 = 1260;
const CLIMB_Y1 = 1300;
// The mobile thread's points (in story coordinates), shared with the climber.
let mobileThread: ThreadSamples | null = null;

// On phones, hold the climber and drag her along her stretch of thread.
// Only she captures the finger, so the rest of the page still scrolls.
function MobileClimber() {
  const ref = useRef<HTMLDivElement>(null);
  const [pos, setPos] = useState(0.55);
  const [grip, setGrip] = useState<{ x: number; y: number } | null>(null);
  const [dragging, setDragging] = useState(false);
  // Put her hands on the drawn thread, at the point nearest the finger
  // along her stretch.
  const move = (clientX: number) => {
    const block = ref.current?.parentElement;
    const root = block?.parentElement;
    if (!block || !root || !mobileThread) return;
    const r = block.getBoundingClientRect();
    const x = Math.min(r.width * 0.84, Math.max(r.width * 0.2, clientX - r.left));
    const { xs, ys } = mobileThread;
    const top = block.offsetTop;
    let best = -1;
    for (let i = 0; i < xs.length; i += 1) {
      const y = (ys[i] ?? 0) - top;
      const px = xs[i] ?? 0;
      if (y < CLIMB_Y0 - 90 || y > CLIMB_Y1 + 90 || px < r.width * 0.2 || px > r.width * 0.84) continue;
      if (best < 0 || Math.abs((xs[i] ?? 0) - x) < Math.abs((xs[best] ?? 0) - x)) best = i;
    }
    if (best < 0) return;
    setPos((xs[best] ?? 0) / r.width);
    setGrip({ x: xs[best] ?? 0, y: (ys[best] ?? 0) - top });
  };
  const y = grip ? grip.y : CLIMB_Y0 + (CLIMB_Y1 - CLIMB_Y0) * pos + Math.sin(pos * Math.PI) * 14;
  return (
    <div
      ref={ref}
      className="absolute h-[156px] w-24 touch-none"
      style={{ left: grip ? grip.x : `${pos * 100}%`, top: y, translate: `-${GRIP_X * 100}% -${GRIP_Y * 100}%`, transition: dragging ? "none" : "left .4s, top .4s" }}
      onPointerDown={(e) => {
        e.currentTarget.setPointerCapture(e.pointerId);
        setDragging(true);
      }}
      onPointerMove={(e) => dragging && move(e.clientX)}
      onPointerUp={() => setDragging(false)}
      onPointerCancel={() => setDragging(false)}
    >
      <Figure
        src={climber}
        alt="someone hanging from the thread"
        label="apparently i like climbing things."
        size="fill"
        hang={!dragging}
        still={dragging}
        // wherever she's climbed to, keep her bubble on screen
        labelStyle={pos < 0.35 ? { left: 0, translate: "none" } : pos > 0.65 ? { left: "auto", right: 0, translate: "none" } : {}}
      />
    </div>
  );
}

function MobileStory({ ready, onWork }: { ready: boolean; onWork: () => void }) {
  const rootRef = useRef<HTMLDivElement>(null);
  const tangleRef = useRef<SVGSVGElement>(null);
  const pathRef = useRef<SVGPathElement>(null);
  const tipRef = useRef<SVGCircleElement>(null);
  const samplesRef = useRef<ThreadSamples | null>(null);
  const [geo, setGeo] = useState<{ d: string; w: number; h: number } | null>(null);

  // Trace the thread through every anchor, starting at the tangle's loose end.
  useEffect(() => {
    const measure = () => {
      const root = rootRef.current;
      const svg = tangleRef.current;
      if (!root || !svg || root.offsetParent === null) return;
      const r = root.getBoundingClientRect();
      const t = svg.getBoundingClientRect();
      // The tangle's viewBox is 550×600 from (250,100), scaled to fit and
      // centred; its loose end is at (569,199).
      const k = Math.min(t.width / 550, t.height / 600);
      const points: Waypoint[] = [[t.left - r.left + (t.width - 550 * k) / 2 + 319 * k, t.top - r.top + (t.height - 600 * k) / 2 + 99 * k]];
      root.querySelectorAll<HTMLElement>("[data-anchor]").forEach((el) => {
        const a = el.getBoundingClientRect();
        const loop = Number(el.dataset["anchor"]);
        points.push(loop ? [a.left - r.left, a.top - r.top, loop] : [a.left - r.left, a.top - r.top]);
      });
      const segments = threadSegments(points, 1, 1);
      samplesRef.current = sampleSegments(segments, 24);
      mobileThread = samplesRef.current;
      setGeo({ d: segmentsPath(segments), w: r.width, h: r.height });
    };
    measure();
    void document.fonts?.ready.then(measure);
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, []);

  // Draw the thread down to ~70% of the screen as you scroll, like a pen
  // following your thumb; scrolling back up rewinds it.
  useEffect(() => {
    if (!geo) return;
    let frame = 0;
    const draw = () => {
      frame = 0;
      const root = rootRef.current;
      const path = pathRef.current;
      const tip = tipRef.current;
      const samples = samplesRef.current;
      if (!root || !path || !tip || !samples) return;
      const { xs, ys, lengths, total } = samples;
      // Nothing leaves the tangle until you scroll; then the thread grows with
      // the scroll until it catches up with ~70% down the screen.
      const top = root.getBoundingClientRect().top;
      const reach = Math.min(window.innerHeight * 0.7 - top, (ys[0] ?? 0) + Math.max(0, -top) * 1.4);
      let i = 0;
      while (i < xs.length - 1 && (ys[i] ?? 0) < reach) i += 1;
      const length = lengths[i] ?? 0;
      path.style.strokeDashoffset = `${1 - length / total}`;
      tip.setAttribute("cx", `${xs[i]}`);
      tip.setAttribute("cy", `${ys[i]}`);
      tip.style.opacity = length > 0 && length < total * 0.999 ? "1" : "0";
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(draw);
    };
    draw();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
    };
  }, [geo]);

  // Things sharpen in as they scroll into view.
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => {
        if (!e.isIntersecting) return;
        e.target.setAttribute("data-shown", "");
        io.unobserve(e.target);
      }),
      { rootMargin: "0px 0px -8% 0px", threshold: 0.15 },
    );
    root.querySelectorAll(".reveal").forEach((el) => io.observe(el));
    // Story comments, said once each as their moment scrolls up the screen.
    const talk = new IntersectionObserver(
      (entries) => entries.forEach((e) => {
        const line = (e.target as HTMLElement).dataset["say"];
        if (!e.isIntersecting || !line) return;
        say(`story:${line}`, line);
        talk.unobserve(e.target);
      }),
      { rootMargin: "0px 0px -40% 0px" },
    );
    root.querySelectorAll("[data-say]").forEach((el) => talk.observe(el));
    return () => {
      io.disconnect();
      talk.disconnect();
    };
  }, []);

  return (
    <div ref={rootRef} className="relative overflow-hidden md:hidden">
      {geo && (
        <svg aria-hidden="true" className={cn("pointer-events-none absolute left-0 top-0 transition-opacity duration-700", ready ? "opacity-100" : "opacity-0")} width={geo.w} height={geo.h} viewBox={`0 0 ${geo.w} ${geo.h}`}>
          <mask id="ant-trail-mobile" maskUnits="userSpaceOnUse" x="0" y="0" width={geo.w} height={geo.h}>
            <path ref={pathRef} d={geo.d} pathLength="1" strokeDasharray="1" style={{ strokeDashoffset: 1 }} fill="none" stroke="white" strokeWidth="10" strokeLinecap="round" />
          </mask>
          <path className="animate-march" mask="url(#ant-trail-mobile)" d={geo.d} fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeDasharray={ANTS_DASH} />
          <circle ref={tipRef} r="4" cx="0" cy="0" style={{ opacity: 0 }} className="fill-background stroke-foreground" strokeWidth="1.5" />
        </svg>
      )}

      {/* the anatomy of a curious developer */}
      <div className="relative h-[110svh]">
        <svg ref={tangleRef} data-mind-tangle aria-hidden="true" viewBox="250 100 550 600" className="absolute inset-x-0 top-[27svh] h-[50svh] w-full overflow-visible">
          <path className="animate-draw-string" style={{ animationDuration: "2.6s", animationPlayState: ready ? "running" : "paused" }} pathLength="1" strokeDasharray="1" d={TANGLE} fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        <div className={cn("absolute right-5 top-[17svh] flex w-44 items-start gap-1.5 text-[0.8rem] leading-snug text-muted-foreground transition-opacity duration-700", ready ? "opacity-100" : "opacity-0")}>
          <svg aria-hidden="true" viewBox="0 0 40 30" className="mt-4 h-5 w-7 shrink-0"><path d="M38 4 C24 6 12 14 4 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" /><path d="M4 24 L13 22 M4 24 L7 15" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" /></svg>
          <span>an almost accurate map of everything on my mind.</span>
        </div>
        <Anchor x="86%" y="66svh" />
        <Anchor x="93%" y="100svh" />
      </div>

      {/* i tinker with a lot of stuff — objects spread out on alternating sides */}
      <div className="relative h-[1500px]">
        <span data-say="careful. rabbit holes ahead." className="absolute left-0 top-0 h-px w-px" />
        <MobileObject src={laptop} alt="a laptop covered in stickers" label="this is where most things begin." style={{ left: "3%", top: 20 }} delay="0s" />
        <MobileObject src={keys} alt="a set of keycaps" label="one more idea. just one." style={{ right: "5%", top: 190 }} delay=".4s" />
        <Anchor x="95%" y={400} />
        <div className="reveal absolute inset-x-0 top-[420px] mx-auto max-w-[17rem] text-center">
          <p className="text-muted-foreground">i tinker with a lot of stuff.</p>
          <h2 className="mt-1 whitespace-nowrap font-serif text-[2.1rem] leading-tight">a jack of all trades</h2>
          <p className="mt-1 text-sm text-muted-foreground">what a cool way to say i fall down rabbit holes.</p>
        </div>
        <Anchor x="95%" y={590} />
        <MobileObject src={camera} alt="an instant camera" label="i like keeping little pieces of time." style={{ left: "4%", top: 630 }} delay=".8s" />
        <MobileObject src={kalari} alt="Hari in a kalari stance, one arm raised" label="kalari. balance, the hard way." size="md" style={{ right: "3%", top: 820 }} delay="1.2s" />
        <MobileObject src={badminton} alt="a badminton racket and shuttle" label="competitive. occasionally." style={{ left: "6%", top: 1010 }} delay="1.6s" />
        <MobileObject src={cricket} alt="a cricket bat and ball" label="or a quick game of cricket?" style={{ right: "6%", top: 1040 }} delay="1.2s" />
        {/* the climber gets her own stretch of thread to be dragged along */}
        <Anchor x="4%" y={CLIMB_Y0} />
        <MobileClimber />
        <Anchor x="96%" y={CLIMB_Y1} />
      </div>

      {/* but few things have my heart — object above its words, alternating sides */}
      <div className="relative px-5 pt-6">
        <span data-say="okay, the soft part." className="absolute left-0 top-0 h-px w-px" />
        <Anchor x="5%" y={0} />
        <Anchor x="5%" y={110} />
        <h2 className="reveal text-center font-serif text-[2.4rem] leading-none">but few things<br />have my heart.</h2>
        {heart.map((h, index) => {
          const right = index % 2 === 1;
          return (
            <div key={h.title} className={cn("reveal relative mt-10 w-[66%]", right && "ml-auto text-right")}>
              <div className={cn("relative w-fit", right && "ml-auto")}>
                <Figure src={h.src} alt={h.alt} label={h.label} size="sm" delay={`${index * 0.5}s`} />
                <span data-anchor className="absolute left-1/2 top-1/2" />
              </div>
              <p className="font-serif text-2xl leading-tight">{h.title}</p>
              <p className="mt-1 text-sm leading-snug text-muted-foreground">{h.body}</p>
              {/* leave along the outer edge, below the words */}
              <Anchor x={right ? "calc(100% + 0.25rem)" : "-0.25rem"} y="calc(100% + 0.75rem)" />
            </div>
          );
        })}
      </div>

      {/* somehow, i keep ending up... — the years hang off the thread */}
      <div className="relative mt-20 px-5">
        <span data-say="the short version. very short." className="absolute left-0 top-20 h-px w-px" />
        <Anchor x="6%" y={-20} />
        <p className="reveal mx-auto max-w-[18rem] text-center font-serif text-[2rem] leading-tight">somehow,<br /><span className="text-muted-foreground">i keep ending up...</span></p>
        <ol className="relative mt-10 pl-9">
          {timeline.map((stop) => (
            <li key={stop.year + stop.title} className="reveal relative pb-7">
              <span data-anchor className="absolute -left-[1.1rem] top-[0.7rem]" />
              <span aria-hidden="true" className="absolute -left-[1.1rem] top-[0.7rem] h-px w-3 bg-muted-foreground/60" />
              <span aria-hidden="true" className="absolute left-[-0.4rem] top-[0.55rem] h-1.5 w-1.5 rounded-full bg-muted-foreground" />
              <p>{stop.title}</p>
              <p className="text-sm leading-snug text-muted-foreground">{stop.line}</p>
              <p className="mt-0.5 text-xs text-muted-foreground/80">{stop.year}</p>
            </li>
          ))}
        </ol>
        <Anchor x="6%" y="100%" />
      </div>
      <div className="relative px-5 pt-4">
        <p className="reveal text-center font-serif text-[2rem]"><span className="text-muted-foreground">...taking</span> ownership.</p>
        <div className="reveal mx-auto mt-3 max-w-[19rem] text-center text-sm leading-snug">
          <p>most things i got curious about, i ended up building.</p>
          <p className="text-muted-foreground">most things i built, i ended up looking after.</p>
        </div>
        <Anchor x="5%" y="calc(100% + 1rem)" />
      </div>

      {/* apparently, i don't know how to leave things alone — tied in a loop */}
      <div className="relative mt-16 px-5">
        <Anchor x="89%" y={-24} />
        <Anchor x="90%" y={150} />
        <p className="reveal font-serif text-[2.3rem] leading-[1.05]">apparently, <span className="text-muted-foreground">i don't know how to leave things alone.</span></p>
        <div className="reveal relative mt-4 h-[270px]">
          <span data-say="yes, it's a loop. i'm aware." className="absolute left-0 top-1/2 h-px w-px" />
          <Anchor x="86%" y={205} />
          <Anchor x="50%" y={230} loop={MOBILE_LOOP} />
          <span className="absolute -translate-x-1/2 translate-y-3 whitespace-nowrap text-sm" style={{ left: "50%", top: 230 }}>notice it.</span>
          <span className="absolute -translate-y-1/2 whitespace-nowrap text-sm" style={{ left: `calc(50% + ${MOBILE_LOOP + 10}px)`, top: 230 - MOBILE_LOOP }}>understand it.</span>
          <span className="absolute -translate-x-1/2 -translate-y-[calc(100%+0.6rem)] whitespace-nowrap text-sm" style={{ left: "50%", top: 230 - 2 * MOBILE_LOOP }}>build it.</span>
          <span className="absolute -translate-x-[calc(100%+0.6rem)] -translate-y-1/2 whitespace-nowrap text-sm" style={{ left: `calc(50% - ${MOBILE_LOOP}px)`, top: 230 - MOBILE_LOOP }}>hand it over.</span>
          <span className="absolute -translate-x-1/2 -translate-y-1/2 font-serif text-2xl italic" style={{ left: "50%", top: 230 - MOBILE_LOOP }}>repeat.</span>
        </div>
      </div>

      {/* enough autobiography — the thread ends at the button */}
      <div className="relative px-5 pb-24 pt-14 text-center">
        <span data-say="go on. it's the good part." className="absolute left-0 top-10 h-px w-px" />
        <Anchor x="94%" y={40} />
        <p className="reveal text-sm text-muted-foreground">enough autobiography.</p>
        <h2 className="reveal mt-2 font-serif text-[2.3rem] leading-tight">let's look at what<br />came out of it.</h2>
        <div className="relative mt-7 inline-block">
          <span data-anchor className="absolute left-[calc(100%+2.75rem)] top-[-0.25rem]" />
          <span data-anchor className="absolute left-full top-1/2" />
          <Button variant="ink" onClick={onWork}>see the work <ArrowDown className="ml-2 h-4 w-4" /></Button>
        </div>
      </div>
    </div>
  );
}

function Works() {
  return (
    <section id="work" className="relative min-h-screen border-t border-foreground bg-background px-5 pb-24 pt-28 sm:px-8">
      <div className="pointer-events-none absolute inset-x-0 top-0 overflow-hidden" aria-hidden="true"><p className="translate-y-[-38%] whitespace-nowrap text-[26vw] font-semibold leading-none text-muted">WORKS</p></div>
      <div className="relative mx-auto grid max-w-[1500px] gap-16 pt-[18vw] lg:grid-cols-[minmax(280px,0.65fr)_minmax(0,1.35fr)]">
        <aside className="h-fit lg:sticky lg:top-28">
          <p className="text-sm text-muted-foreground">selected work</p>
          <h2 className="mt-4 max-w-md font-serif text-5xl leading-none sm:text-6xl">a few things,<br /><em>chosen on purpose.</em></h2>
          <p className="mt-8 max-w-sm text-muted-foreground">AI and GIS, built end to end.</p>
        </aside>
        <div className="grid gap-20">
          {projects.map((project) => (
            <article key={project.title} className="group">
              {project.live ?? project.code ? (
                <a href={project.live ?? project.code} target="_blank" rel="noreferrer" className="block overflow-hidden border border-border bg-muted" data-cursor={project.live ? "see it live ↗" : "view on GitHub ↗"}>
                  <img src={project.image} alt={project.title} loading="lazy" width={1200} height={912} className="aspect-[4/3] w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.025]" />
                </a>
              ) : (
                <div className="block overflow-hidden border border-border bg-muted">
                  <img src={project.image} alt={project.title} loading="lazy" width={1200} height={912} className="aspect-[4/3] w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.025]" />
                </div>
              )}
              <div className="mt-5 grid grid-cols-[minmax(0,1fr)_auto] items-start gap-5">
                <div className="min-w-0"><p className="text-xs text-muted-foreground">{project.number} / {project.tags.join(" · ")}</p><h3 className="mt-1 font-serif text-4xl">{project.title}</h3><p className="mt-2 max-w-xl text-muted-foreground">{project.blurb}</p></div>
                {project.code && (
                  <Button asChild variant="paper" size="icon"><a href={project.code} target="_blank" rel="noreferrer" aria-label={`${project.title} on GitHub`} data-cursor="read the code ↗"><ArrowUpRight className="h-5 w-5" /></a></Button>
                )}
              </div>
            </article>
          ))}
          {/* the way down to everything else */}
          <div className="flex flex-wrap items-center gap-x-6 gap-y-3 border-t border-border pt-10">
            <p className="font-serif text-3xl">interested? <span className="text-muted-foreground">there's more.</span></p>
            <a href={GITHUB} target="_blank" rel="noreferrer" data-cursor="where the rabbit holes live." className="group inline-flex min-w-[13.5rem] items-center justify-center gap-3 rounded-full border border-foreground px-6 py-3 text-lg transition-colors duration-300 hover:bg-foreground hover:text-background">
              explore more <span className="transition-transform duration-300 group-hover:translate-x-1">→</span>
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}

// What I say as people keep playing with the cutout — one line per stretch,
// getting less patient, until it's time to just talk.
const meLines = [
  "oh, hi. you found me.",
  "hey, careful.",
  "okay, that tickles.",
  "you're enjoying this, aren't you?",
  "i'm a developer, not a rubber band.",
  `okay, enough. let's connect? ↓ ${EMAIL}`,
];

// My cutout, pinned by the raised hand. Hover and it pops forward and says
// hi; grab and drag to stretch it like rubber from that hand, and it springs
// back on release. Every stretch gets a new (less patient) line.
function MeCutout({ visible, phone = false, imgRef }: { visible: boolean; phone?: boolean; imgRef?: RefObject<HTMLImageElement | null> }) {
  const start = useRef<{ x: number; y: number } | null>(null);
  const [pull, setPull] = useState({ x: 0, y: 0 });
  const [dragging, setDragging] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [stretches, setStretches] = useState(0);
  const [typed, setTyped] = useState("");

  // Stretch along the pull, squeezing the other way so it feels like rubber.
  const stretch = Math.min(1.8, Math.max(0.6, 1 + pull.y / 400));
  const squeeze = 1 / Math.sqrt(stretch);
  const lean = Math.max(-25, Math.min(25, pull.x / 12));

  const pulledHard = dragging && (stretch > 1.5 || stretch < 0.7 || Math.abs(lean) > 20);
  const line = pulledHard ? "ow. that's not how bodies work." : meLines[Math.min(stretches, meLines.length - 1)]!;
  const talking = hovered || dragging;
  useEffect(() => {
    if (talking) quietOthers(-2);
  }, [talking]);

  // Type each new line out, like the other objects' confessions.
  useEffect(() => {
    if (!talking) {
      setTyped("");
      return;
    }
    let index = 0;
    const timer = window.setInterval(() => {
      index += 1;
      setTyped(line.slice(0, index));
      if (index >= line.length) window.clearInterval(timer);
    }, 26);
    return () => window.clearInterval(timer);
  }, [talking, line]);

  const letGo = () => {
    if (start.current && (Math.abs(pull.x) > 20 || Math.abs(pull.y) > 20)) setStretches((n) => n + 1);
    start.current = null;
    setDragging(false);
    setPull({ x: 0, y: 0 });
  };

  return (
    <>
      <div
        aria-live="polite"
        style={phone ? { left: "-0.5rem", top: "22%", transitionTimingFunction: "cubic-bezier(.34,1.56,.64,1)" } : { left: `${HAND_X + 8}vw`, top: `${HAND_Y + 14}vh`, transitionTimingFunction: "cubic-bezier(.34,1.56,.64,1)" }}
        className={cn(
          "absolute z-10 w-max max-w-[16rem] whitespace-pre-line rounded-[18px_18px_18px_5px] border border-cursor-border bg-cursor px-4 py-2 text-sm text-cursor-foreground shadow-lg transition-[opacity,scale] duration-300",
          phone && "max-w-[calc(42vw-1.5rem)] -translate-x-full rounded-[18px_18px_5px_18px]",
          talking ? "scale-100 opacity-100" : "scale-90 opacity-0",
        )}
      >
        {typed}
        <span className="animate-pulse">|</span>
      </div>
      <img
        ref={imgRef}
        src={me}
        alt="Hari, one hand up in a peace sign, holding the end of the thread"
        draggable={false}
        onContextMenu={(e) => e.preventDefault()}
        data-cursor=""
        onPointerEnter={() => setHovered(true)}
        onPointerLeave={() => setHovered(false)}
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId);
          start.current = { x: e.clientX, y: e.clientY };
          setDragging(true);
        }}
        onPointerMove={(e) => {
          if (!start.current) return;
          setPull({ x: e.clientX - start.current.x, y: e.clientY - start.current.y });
        }}
        onPointerUp={letGo}
        onPointerCancel={letGo}
        className={cn(
          phone ? "relative block h-auto w-full touch-none select-none object-fill" : "pointer-events-auto absolute max-w-none touch-none select-none object-fill",
          dragging ? "cursor-grabbing" : "cursor-grab",
          visible ? "opacity-100" : "opacity-0",
        )}
        style={{
          ...(phone ? { aspectRatio: PHOTO_ASPECT } : { height: PHOTO_H, width: `calc(${PHOTO_H} * ${PHOTO_ASPECT})`, left: `${HAND_X}vw`, top: `${HAND_Y}vh`, translate: `-${PEN_X}% -${PEN_Y}%` }),
          transformOrigin: `${PEN_X}% ${PEN_Y}%`,
          transform: `skewX(${-lean}deg) scale(${(hovered && !dragging ? 1.04 : 1) * squeeze}, ${(hovered && !dragging ? 1.04 : 1) * stretch})`,
          filter: talking ? "drop-shadow(0 24px 30px rgb(0 0 0 / 0.22))" : "drop-shadow(0 6px 10px rgb(0 0 0 / 0.08))",
          // Follow the finger instantly while dragging; wobble back when let go.
          transition: dragging ? "filter .3s" : "transform .9s cubic-bezier(.2,2.2,.4,.8), filter .3s, opacity .4s",
        }}
      />
    </>
  );
}

// A handwritten margin note, like scribbles on the page.
function Scribble({ className, rotate = -10, children }: { className?: string; rotate?: number; children: ReactNode }) {
  return (
    <p className={cn("font-hand text-[1.05rem] leading-[1.3] tracking-[0.08em] text-foreground/75", className)} style={{ rotate: `${rotate}deg` }}>
      {children}
    </p>
  );
}

// A small hand-drawn arrow. `d` is the stroke; the head is drawn at its end.
function ScribbleArrow({ d, head, className, style }: { d: string; head: string; className?: string; style?: CSSProperties }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 60 60" className={cn("absolute h-10 w-10 overflow-visible text-foreground/70", className)} style={style}>
      <path d={d} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
      <path d={head} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

const pill = "inline-flex items-center justify-between gap-10 rounded-xl px-5 text-[1.05rem] transition-colors";

// The thread from my feet to the map of my mind, in pixels measured from the
// hero: `d` runs from under my shoes, out of the hero's bottom edge and into
// the tangle's loose end. `top` is the hero's height, `drop` how far the
// path carries on below it.
type MindLinkGeometry = { d: string; w: number; h: number; top: number; drop: number };

// The front page on phones: my name, what this is, and me holding the end of a
// thread that runs out of the "hi.", down the screen into my head, and from
// under my feet on into the map of my mind below (`onLink` and `onReached`
// hand that last stretch to the map's top edge to draw).
function PhoneHero({ onLink, onReached, onMap }: { onLink: (link: MindLinkGeometry | null) => void; onReached: (reached: boolean) => void; onMap: () => void }) {
  const ref = useRef<HTMLDivElement>(null);
  const hiRef = useRef<HTMLSpanElement>(null);
  const imgRef = useRef<HTMLImageElement>(null);
  const threadRef = useRef<SVGPathElement>(null);
  // Only the two moments that change the layout go through React: the words
  // arriving, and the thread reaching me.
  const [stage, setStage] = useState({ seen: false, reached: false });
  const [thread, setThread] = useState<{ d: string; w: number; h: number } | null>(null);
  const [heroLink, setHeroLink] = useState<MindLinkGeometry | null>(null);
  useEffect(() => onReached(stage.reached), [stage.reached, onReached]);
  // Latest callback, so the measuring effect never has to re-run for it.
  const onLinkRef = useRef(onLink);
  onLinkRef.current = onLink;

  // Trace the thread in pixels once everything has its size.
  useEffect(() => {
    const measure = () => {
      const hi = hiRef.current;
      const root = ref.current;
      const img = imgRef.current;
      if (!hi || !root || !img) return;
      if (root.offsetParent === null) {
        // hidden (laptop layout): drop the phone thread so it can't linger
        setThread(null);
        setHeroLink(null);
        onLinkRef.current(null);
        return;
      }
      const r = hi.getBoundingClientRect();
      const q = root.getBoundingClientRect();
      const m = img.getBoundingClientRect();
      const w = q.width;
      const start: Waypoint = [r.right - q.left + 6, r.top - q.top + r.height * 0.55];
      const hand: Waypoint = [m.left - q.left + m.width * (PEN_X / 100), m.top - q.top + m.height * (PEN_Y / 100)];
      setThread({ d: segmentsPath(threadSegments([start, [w * 0.9, start[1] + 36], [w * 0.95, (start[1] + hand[1]) / 2], [w * 0.93, hand[1] - 60], hand], 1, 1)), w, h: q.height });
      // ...and from under my feet down to the loose end of the tangle below
      // (its viewBox is 550×600 from (250,100); the loose end is at (569,199)).
      const tangle = document.querySelector<SVGSVGElement>("[data-mind-tangle]");
      let link: MindLinkGeometry | null = null;
      if (tangle && m.height > 0) {
        const t = tangle.getBoundingClientRect();
        const k = Math.min(t.width / 550, t.height / 600);
        const end: Waypoint = [t.left - q.left + (t.width - 550 * k) / 2 + 319 * k, t.top - q.top + (t.height - 600 * k) / 2 + 99 * k];
        const ground = m.bottom - q.top + 4;
        const left = m.left - q.left;
        const d = segmentsPath(threadSegments([[left + m.width * 0.78, ground], [left + m.width * 0.45, ground + 14], [(left + end[0]) / 2, (ground + end[1]) / 2], end], 1, 1));
        link = { d, w, h: q.height, top: q.height, drop: Math.max(0, end[1] - q.height) + 24 };
      }
      setHeroLink(link);
      onLinkRef.current(link);
    };
    measure();
    void document.fonts?.ready.then(measure);
    // The cutout has no height until it loads, so trace again once it has.
    const photo = imgRef.current;
    photo?.addEventListener("load", measure);
    window.addEventListener("resize", measure);
    return () => {
      photo?.removeEventListener("load", measure);
      window.removeEventListener("resize", measure);
    };
  }, []);

  // The thread travels toward me on its own, easing in after the page opens.
  useEffect(() => {
    let frame = 0;
    let current = 0;
    const tick = () => {
      current = Math.min(1, current + (1 - current) * 0.045 + 0.004);
      if (threadRef.current) threadRef.current.style.strokeDashoffset = `${1 - current}`;
      const next = { seen: current > 0.3, reached: current >= 0.98 };
      setStage((s) => (s.seen === next.seen && s.reached === next.reached ? s : next));
      if (current < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, []);

  return (
    <div ref={ref} className="relative overflow-hidden px-5 pb-8 pt-28 sm:px-8 md:hidden">
      {thread && (
        <svg aria-hidden="true" className="pointer-events-none absolute left-0 top-0" width={thread.w} height={thread.h} viewBox={`0 0 ${thread.w} ${thread.h}`}>
          <path ref={threadRef} d={thread.d} pathLength="1" strokeDasharray="1" style={{ strokeDashoffset: 1 }} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      )}
      {heroLink && (
        <svg aria-hidden="true" className="pointer-events-none absolute left-0 top-0 z-10" width={heroLink.w} height={heroLink.h} viewBox={`0 0 ${heroLink.w} ${heroLink.h}`}>
          <MindLinkPath d={heroLink.d} drawn={stage.reached} />
        </svg>
      )}
      <div {...arrive(stage.seen, "0s", "relative")}>
        <h1 className="text-[2.3rem] font-semibold leading-[0.95]">
          <span ref={hiRef}>the anatomy of a</span>
          <br />
          <span className="font-serif italic">curious developer.</span>
        </h1>
        <div className="relative ml-auto mt-6 w-[58%]">
          <MeCutout phone visible={stage.reached} imgRef={imgRef} />
        </div>
      </div>
      <button onClick={onMap} className="story-link mt-10 block bg-transparent text-xs text-muted-foreground/70" data-cursor="follow the thread">
        the map of my mind <span aria-hidden="true">↓</span>
      </button>
    </div>
  );
}

// The way to reach me, saved for the very end: the page is the long answer to
// "who is this?", and this is where it politely asks what's next.
function Closing() {
  return (
    <section id="contact" className="relative overflow-hidden border-t border-border px-5 py-24 sm:px-8 md:px-[4.5vw] md:py-32">
      <div className="mx-auto grid max-w-[1500px] gap-14 md:grid-cols-[minmax(0,1fr)_auto] md:items-end">
        <div>
          <p className="mb-8 font-serif text-[clamp(2rem,3.4vw,4.2rem)] leading-none">
            oh, hi. i'm{" "}
            <span className="whitespace-nowrap">
              <em>
                <ParticleText text="Hari Kiran" />
              </em>
              .
            </span>
          </p>
          <p className="text-[clamp(1.05rem,1.25vw,1.35rem)] leading-[1.2] text-muted-foreground">still curious.<br />still building.<br />still opening tabs.</p>
          <h2 className="mt-7 font-serif text-[clamp(2.2rem,4.6vw,5.2rem)] leading-[1.04]">let's build something<br />the internet <em>hasn't seen yet</em>.</h2>
          <div className="mt-9 flex w-fit max-w-full flex-col items-start gap-3">
            <a href={`mailto:${EMAIL}`} className={cn(pill, "min-w-64 max-w-full gap-4 bg-foreground py-3 text-[0.92rem] text-background hover:bg-foreground/85 sm:gap-10 sm:text-[1.05rem]")} data-cursor="send the interesting idea.">{EMAIL} <ArrowUpRight className="h-4 w-4" /></a>
            <div className="flex flex-wrap gap-3">
              <a href={LINKS.linkedin} target="_blank" rel="noreferrer" className={cn(pill, "border border-foreground/50 py-2.5 hover:bg-foreground/5")} data-cursor="the professional version.">linkedin <ArrowUpRight className="h-4 w-4" /></a>
              <a href={LINKS.github} target="_blank" rel="noreferrer" className={cn(pill, "border border-foreground/50 py-2.5 hover:bg-foreground/5")} data-cursor="where the rabbit holes live.">github <ArrowUpRight className="h-4 w-4" /></a>
              <a href={LINKS.x} target="_blank" rel="noreferrer" className={cn(pill, "border border-foreground/50 py-2.5 hover:bg-foreground/5")} data-cursor="unfiltered thoughts.">x <ArrowUpRight className="h-4 w-4" /></a>
            </div>
          </div>
        </div>
        {/* the astronaut, with its fun fact scribbled beside it */}
        <div className="flex items-end gap-1">
          <div className="relative mb-24">
            <Scribble className="w-36" rotate={-10}>fun fact:<br />i wanted to be<br />an astronaut.</Scribble>
            <ScribbleArrow className="-right-8 top-[4.5rem]" d="M4 8 C8 22 18 30 34 30" head="M34 30 L25 24 M34 30 L26 37" />
          </div>
          <Figure src={astronaut} alt="a small astronaut holding a star" label="still aiming for the stars. just with code." size="sm" />
        </div>
      </div>
      <button onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })} className="story-link mt-16 block bg-transparent text-xs text-muted-foreground/70 md:ml-auto" data-cursor="rewind ↑">back to top ↑</button>
    </section>
  );
}

// The connecting thread, drawn on once the hero's thread has reached my hand.
function MindLinkPath({ d, drawn, pathRef }: { d: string; drawn: boolean; pathRef?: RefObject<SVGPathElement | null> }) {
  return <path ref={pathRef} d={d} pathLength="1" strokeDasharray="1" style={{ strokeDashoffset: drawn ? 0 : 1, transition: "stroke-dashoffset 1.8s cubic-bezier(.4,0,.2,1)" }} fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />;
}

// The lower half of that thread, at the top of the map of my mind. It is the
// same path as the hero's, shifted up by the hero's height and clipped to this
// box, so the two halves meet exactly at the seam and end on the tangle.
function MindLink({ link, drawn }: { link: MindLinkGeometry | null; drawn: boolean }) {
  if (!link) return null;
  return (
    <svg aria-hidden="true" className="pointer-events-none absolute left-0 top-0 z-20" width={link.w} height={link.drop} viewBox={`0 ${link.top} ${link.w} ${link.drop}`}>
      <MindLinkPath d={link.d} drawn={drawn} />
    </svg>
  );
}

// Phones have no cursor, so the story's comments pop up as a little chat
// bubble in the bottom corner instead — typed out, then gone.
function PhoneComment() {
  const [comment, setComment] = useState<CursorComment | null>(null);
  const [typed, setTyped] = useState("");

  useEffect(() => {
    const onComment = (event: Event) => {
      const next = (event as CustomEvent<CursorComment>).detail;
      if (next.id !== "hover" && window.innerWidth < 768) setComment(next);
    };
    const hush = (e: Event) => {
      if ((e as CustomEvent<number>).detail !== -1) setComment(null);
    };
    window.addEventListener("figure-open", hush);
    window.addEventListener("cursor-comment", onComment);
    return () => {
      window.removeEventListener("figure-open", hush);
      window.removeEventListener("cursor-comment", onComment);
    };
  }, []);

  useEffect(() => {
    setTyped("");
    if (!comment) return;
    let index = 0;
    let fade = 0;
    const timer = window.setInterval(() => {
      index += 1;
      setTyped(comment.text.slice(0, index));
      if (index >= comment.text.length) {
        window.clearInterval(timer);
        fade = window.setTimeout(() => setComment((c) => (c === comment ? null : c)), 3800);
      }
    }, 32);
    return () => {
      window.clearInterval(timer);
      window.clearTimeout(fade);
    };
  }, [comment]);

  return (
    <div aria-hidden="true" className="pointer-events-none fixed bottom-5 left-4 z-[90] md:hidden">
      <div
        className={cn(
          "origin-bottom-left whitespace-nowrap rounded-[24px_24px_24px_2px] border-2 border-cursor-border bg-cursor px-4 py-2 text-sm font-medium text-cursor-foreground transition-[opacity,scale] duration-300 [filter:drop-shadow(4px_4px_5px_rgb(46_144_250/0.16))]",
          comment ? "scale-100 opacity-100" : "scale-75 opacity-0",
        )}
        style={{ transitionTimingFunction: "cubic-bezier(.34,1.56,.64,1)" }}
      >
        {typed || " "}
      </div>
    </div>
  );
}

// The cursor's comment bubble. It trails the pointer with a touch of easing
// and says nothing by default — it only speaks when the story or the thing
// under the pointer has something to say, types it out, and fades away.
function CuriousCursor({ visible }: { visible: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  const [comment, setComment] = useState<CursorComment | null>(null);
  const [typed, setTyped] = useState("");
  const [moved, setMoved] = useState(false);
  // Re-places the bubble without the pointer moving (e.g. as text types out).
  const reposition = useRef(() => {});

  useEffect(() => {
    const target = { x: -200, y: -200 };
    const pos = { x: -200, y: -200 };
    let frame = 0;
    const tick = () => {
      pos.x += (target.x - pos.x) * 0.28;
      pos.y += (target.y - pos.y) * 0.28;
      const el = ref.current;
      if (el) {
        // Near the right or bottom edge, the bubble flips to the other side of
        // the pointer so it never runs off screen.
        const bubble = el.firstElementChild as HTMLElement | null;
        const w = bubble?.offsetWidth ?? 0;
        const h = bubble?.offsetHeight ?? 0;
        const left = pos.x + 14 + w > window.innerWidth - 8;
        const up = pos.y + 16 + h > window.innerHeight - 8;
        const x = left ? pos.x - 14 - w : pos.x + 14;
        const y = up ? pos.y - 16 - h : pos.y + 16;
        el.style.transform = `translate3d(${Math.max(8, x)}px, ${Math.max(8, y)}px, 0)`;
        // the sharp corner always points back at the cursor
        if (bubble) {
          const r = ["24px", "24px", "24px", "24px"];
          r[up ? (left ? 2 : 3) : left ? 1 : 0] = "2px";
          bubble.style.borderRadius = r.join(" ");
          bubble.style.transformOrigin = `${up ? "bottom" : "top"} ${left ? "right" : "left"}`;
        }
      }
      frame = Math.abs(target.x - pos.x) + Math.abs(target.y - pos.y) > 0.3 ? requestAnimationFrame(tick) : 0;
    };
    reposition.current = () => {
      if (!frame) frame = requestAnimationFrame(tick);
    };
    const move = (event: PointerEvent) => {
      // The first move puts the bubble right at the pointer, no glide in.
      if (target.x === -200) {
        pos.x = event.clientX;
        pos.y = event.clientY;
      }
      target.x = event.clientX;
      target.y = event.clientY;
      setMoved(true);
      if (!frame) frame = requestAnimationFrame(tick);
    };
    // Hovering something with a comment says it; moving off it goes quiet.
    let hoverText = "";
    const over = (event: PointerEvent) => {
      const el = event.target instanceof Element ? event.target.closest<HTMLElement>("[data-cursor]") : null;
      const text = el?.dataset["cursor"] ?? "";
      if (text === hoverText) return;
      hoverText = text;
      if (text) setComment({ id: "hover", text, fade: false });
      else setComment((c) => (c?.id === "hover" ? null : c));
    };
    const onComment = (event: Event) => setComment((event as CustomEvent<CursorComment>).detail);
    window.addEventListener("pointermove", move, { passive: true });
    window.addEventListener("pointerover", over, { passive: true });
    const hush = (e: Event) => {
      if ((e as CustomEvent<number>).detail !== -1) setComment(null);
    };
    window.addEventListener("figure-open", hush);
    window.addEventListener("cursor-comment", onComment);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerover", over);
      window.removeEventListener("figure-open", hush);
      window.removeEventListener("cursor-comment", onComment);
    };
  }, []);

  // Type the comment out, then let story comments fade after a few seconds.
  // The bubble grows as it types, so keep checking it still fits on screen.
  useEffect(() => {
    reposition.current();
  }, [typed]);

  useEffect(() => {
    setTyped("");
    if (!comment) return;
    let index = 0;
    let fade = 0;
    const timer = window.setInterval(() => {
      index += 1;
      setTyped(comment.text.slice(0, index));
      if (index >= comment.text.length) {
        window.clearInterval(timer);
        if (comment.fade) fade = window.setTimeout(() => setComment((c) => (c === comment ? null : c)), 4500);
      }
    }, 32);
    return () => {
      window.clearInterval(timer);
      window.clearTimeout(fade);
    };
  }, [comment]);

  const showing = visible && moved && comment !== null;
  return (
    <div
      ref={ref}
      aria-hidden="true"
      className="pointer-events-none fixed left-0 top-0 z-[100] hidden will-change-transform motion-reduce:hidden lg:block"
      style={{ transform: "translate3d(-200px, -200px, 0)" }}
    >
      <div
        className={cn(
          "origin-top-left whitespace-nowrap rounded-[2px_24px_24px_24px] border-2 border-cursor-border bg-cursor px-4 py-2 text-sm font-medium text-cursor-foreground transition-[opacity,scale] duration-300 [filter:drop-shadow(4px_4px_5px_rgb(46_144_250/0.16))]",
          showing ? "scale-100 opacity-100" : "scale-75 opacity-0",
        )}
        style={{ transitionTimingFunction: "cubic-bezier(.34,1.56,.64,1)" }}
      >
        {typed || " "}
      </div>
    </div>
  );
}
