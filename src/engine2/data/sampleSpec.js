// ============================================================================
// engine2 / data / sampleSpec.js
// ----------------------------------------------------------------------------
// A hardcoded sample animation for the CHECKPOINT preview. It exercises every
// primitive (circle, line, text) and every op type (fadeIn, move, scale,
// highlight, zoom, fadeOut) so the renderer can be reviewed visually.
//
// Topic: formation of a water molecule (H₂O). Once the generator is built,
// specs of this exact shape will come from Gemini instead.
// ============================================================================

export const sampleSpec = {
  version: '2.0',
  meta: {
    title: { en: 'Formation of Water (H₂O)', ur: 'پانی کی تشکیل (H₂O)' },
  },
  canvas: { width: 800, height: 450, bg: '#FBFAF7' },

  elements: [
    // Oxygen atom (center). Visible-from-start would set opacity:1; here we
    // fade it in on step 1.
    { id: 'oxygen', type: 'circle', cx: 400, cy: 230, r: 70, fill: '#0F766E' },
    { id: 'oxygenLabel', type: 'text', x: 400, y: 230, text: 'O', fill: '#FFFFFF', fontSize: 40, fontWeight: 700 },

    // Two hydrogen atoms, starting far out on either side.
    { id: 'h1', type: 'circle', cx: 150, cy: 230, r: 40, fill: '#3B5BDB' },
    { id: 'h1Label', type: 'text', x: 150, y: 230, text: 'H', fill: '#FFFFFF', fontSize: 26, fontWeight: 700 },
    { id: 'h2', type: 'circle', cx: 650, cy: 230, r: 40, fill: '#3B5BDB' },
    { id: 'h2Label', type: 'text', x: 650, y: 230, text: 'H', fill: '#FFFFFF', fontSize: 26, fontWeight: 700 },

    // Bonds — drawn at the FINAL bonded positions, faded in as they "snap".
    { id: 'bond1', type: 'line', x1: 345, y1: 250, x2: 250, y2: 285, stroke: '#6B6B72', strokeWidth: 6 },
    { id: 'bond2', type: 'line', x1: 455, y1: 250, x2: 550, y2: 285, stroke: '#6B6B72', strokeWidth: 6 },

    // Shared electrons — covalent bonding. Each O–H bond is a SHARED PAIR of
    // 2 electrons (one contributed by oxygen, one by that hydrogen) → 4 dots
    // total. Kept small (r:7) vs the atoms (O r:70, H r:40). They start near
    // their parent atom and later move into the bond's shared zone.
    // Bond 1 (O–H1) pair:
    { id: 'e1a', type: 'circle', cx: 334, cy: 254, r: 7, fill: '#444444', stroke: '#FFFFFF', strokeWidth: 1.5 },
    { id: 'e1b', type: 'circle', cx: 287, cy: 271, r: 7, fill: '#444444', stroke: '#FFFFFF', strokeWidth: 1.5 },
    // Bond 2 (O–H2) pair:
    { id: 'e2a', type: 'circle', cx: 466, cy: 254, r: 7, fill: '#444444', stroke: '#FFFFFF', strokeWidth: 1.5 },
    { id: 'e2b', type: 'circle', cx: 513, cy: 271, r: 7, fill: '#444444', stroke: '#FFFFFF', strokeWidth: 1.5 },

    // Caption.
    { id: 'caption', type: 'text', x: 400, y: 400, text: { en: 'A water molecule', ur: 'پانی کا مالیکیول' }, fill: '#1A1A1F', fontSize: 22, fontWeight: 600 },
  ],

  steps: [
    {
      narration: {
        en: 'Every water molecule starts with a single oxygen atom.',
        ur: 'ہر پانی کا مالیکیول ایک آکسیجن ایٹم سے شروع ہوتا ہے۔',
      },
      durationMs: 2600,
      ops: [
        { op: 'fadeIn', target: 'oxygen' },
        { op: 'fadeIn', target: 'oxygenLabel' },
      ],
    },
    {
      narration: {
        en: 'Two hydrogen atoms approach from either side.',
        ur: 'دو ہائیڈروجن ایٹم دونوں اطراف سے قریب آتے ہیں۔',
      },
      durationMs: 2600,
      ops: [
        { op: 'fadeIn', target: 'h1' },
        { op: 'fadeIn', target: 'h1Label' },
        { op: 'fadeIn', target: 'h2' },
        { op: 'fadeIn', target: 'h2Label' },
      ],
    },
    {
      narration: {
        en: 'They move in and bond to the oxygen atom.',
        ur: 'وہ اندر آ کر آکسیجن ایٹم سے جُڑ جاتے ہیں۔',
      },
      durationMs: 3000,
      ops: [
        { op: 'move', target: 'h1', dx: 100, dy: 55 },
        { op: 'move', target: 'h1Label', dx: 100, dy: 55 },
        { op: 'move', target: 'h2', dx: -100, dy: 55 },
        { op: 'move', target: 'h2Label', dx: -100, dy: 55 },
        { op: 'fadeIn', target: 'bond1' },
        { op: 'fadeIn', target: 'bond2' },
      ],
    },
    {
      narration: {
        en: 'Oxygen shares one electron with each hydrogen, forming two shared pairs.',
        ur: 'آکسیجن ہر ہائیڈروجن کے ساتھ ایک الیکٹران شیئر کرتا ہے، جس سے دو شیئرڈ جوڑے بنتے ہیں۔',
      },
      durationMs: 2800,
      ops: [
        // Electrons appear near their parent atoms first.
        { op: 'fadeIn', target: 'e1a' },
        { op: 'fadeIn', target: 'e1b' },
        { op: 'fadeIn', target: 'e2a' },
        { op: 'fadeIn', target: 'e2b' },
      ],
    },
    {
      narration: {
        en: "That's four shared electrons in total — this is a covalent bond.",
        ur: 'کل چار الیکٹران شیئر ہوتے ہیں — یہی کوویلنٹ بانڈ ہے۔',
      },
      durationMs: 3000,
      ops: [
        // Each pair moves into the shared zone between O and its hydrogen.
        { op: 'move', target: 'e1a', dx: -36, dy: 7 },
        { op: 'move', target: 'e1b', dx: 19, dy: 2 },
        { op: 'move', target: 'e2a', dx: 36, dy: 7 },
        { op: 'move', target: 'e2b', dx: -19, dy: 2 },
        // Subtle glow to emphasise the shared pairs.
        { op: 'highlight', target: 'e1a', color: '#F59E0B' },
        { op: 'highlight', target: 'e1b', color: '#F59E0B' },
        { op: 'highlight', target: 'e2a', color: '#F59E0B' },
        { op: 'highlight', target: 'e2b', color: '#F59E0B' },
      ],
    },
    {
      narration: {
        en: 'The oxygen shares electrons — the bonds glow.',
        ur: 'آکسیجن الیکٹران شیئر کرتی ہے — بانڈز چمکتے ہیں۔',
      },
      durationMs: 2600,
      ops: [
        { op: 'highlight', target: 'oxygen', color: '#E8956E' },
        { op: 'highlight', target: 'bond1', color: '#E8956E' },
        { op: 'highlight', target: 'bond2', color: '#E8956E' },
      ],
    },
    {
      narration: {
        en: 'Zoom in to see the finished H₂O molecule.',
        ur: 'مکمل H₂O مالیکیول دیکھنے کے لیے زوم کریں۔',
      },
      durationMs: 3000,
      ops: [
        { op: 'zoom', cx: 400, cy: 250, scale: 1.4 },
        { op: 'fadeIn', target: 'caption' },
        { op: 'scale', target: 'oxygen', to: 1.08 },
      ],
    },
    {
      narration: {
        en: 'That is one molecule of water, ready to combine with billions more.',
        ur: 'یہ پانی کا ایک مالیکیول ہے، اربوں مزید کے ساتھ ملنے کو تیار۔',
      },
      durationMs: 3000,
      ops: [
        { op: 'zoom', cx: 400, cy: 225, scale: 1 },
      ],
    },
  ],
};

export default sampleSpec;
