// Recorded steering and pedals, indexed by metres from the start.
// These are not saved transforms. They drive an unmodified 2105 through
// the same tyre model, steering rack, gearbox and snow as the player.
// 0 = straight, 1..a = five pairs of locks, b..k = left-foot brake,
// l..p = partial throttle. Each nonzero lock is listed left, then right.
const pedals = [];
for (const lock of [0, 0.28, 0.46, 0.64, 0.82, 1])
  for (const sign of lock ? [-1, 1] : [1]) pedals.push({ gas: 1, steer: lock * sign });
for (const brake of [0.27, 0.52])
  for (const lock of [0, 0.62, 1])
    for (const sign of lock ? [-1, 1] : [1]) pedals.push({ gas: 1, brake, steer: lock * sign });
for (const lock of [0, 0.55, 1])
  for (const sign of lock ? [-1, 1] : [1]) pedals.push({ gas: 0.6, steer: lock * sign });
export function tape(metres, sequence, commands = pedals) {
  const inputs = Array.from(sequence, (key) => commands[Number.parseInt(key, 36)]);
  const controls = (distance) => inputs[Math.min(inputs.length - 1, Math.max(0, Math.floor(distance / metres)))];
  // The offline trainer can mutate the input stream, never the vehicle pose.
  return Object.assign(controls, { metres, sequence });
}

export const STOCK = { model: 0, number: 66, paint: 0, lights: 2, wheels: 0, vinyl: 1 };
export const DEMOS = [
  tape(4, '001l00210262l446aaa2aanaaa6d6114i2aa86pp21ggppa688kal22dn6afaapaaaaa6n20'),
  tape(6, '00202082afaa66aafda884gj90bh77e999992h799e10aaa4aaaaaaka880'),
  tape(6, '0000000225bfaffa6488a8faagfka6ia820i688aaaaaa427egj999979979999ehb177999he93'),
  tape(5, '00223b22nnmg97999e99eo775732d6afadg2d6appfaaag2iaaf842l59e97999e9301168apafgiaaafkafpaa0'),
];

// A second set of runs is reproducible with just two thumbs. Each
// 8 m segment uses one steering button and one pedal at most.
const buttons = [];
for (const steer of [0, 1, -1])
  for (const [gas, brake] of [
    [1, 0],
    [0, 0],
    [0, 1],
  ])
    buttons.push({ steer, gas, brake });
export const BUTTON_DEMOS = [
  tape(8, '000063333333033333355003330133433421', buttons),
  tape(8, '06400013333334300688006666606666333333333331', buttons),
  tape(8, '000000041333334330433433033333343300668606666666607666666', buttons),
  tape(8, '0030004666666666133303333433304333666666700364333333331', buttons),
];

export const CUP_PILOTS = [
  {
    name: 'Лис',
    number: 24,
    paint: 2,
    runs: [
      [
        tape(6, '003414b2046a8aa884bia8aai32i868aak3888a88aa8a6aa'),
        tape(6, '003416b02468aana88bi4686i32i6ppaak124aak88a6aa64'),
      ],
      [
        tape(5, '0002420226afii288faaak8p6npg30797ooh9c3599957979hocapfk8abgpapaaa68af80'),
        tape(6, '002022822aa8aaa8paa8af2jheblm7oo77779595ggef6kp8bgnaaa8aaa0'),
      ],
      [
        tape(6, '0000000425bfaffa64apa8daagfk86ia620i688a8aaaa447egj799979979999ehb1997979995'),
        tape(6, '0000000225bfaffa648ad8faagkk86ia820i688aaaaaa427egj97999977999eehb1777999993'),
      ],
      [
        tape(6, '02102402ge79997ech931h5kaaga86akkff6ikb6aa866799eee979b1514aaaaaaaaaaaaai0'),
        tape(6, '02102402gc99997eeh931h3f6agaa688kff6ikb8aaa66799eee779b15148a6aa88a8paaak0'),
      ],
    ],
  },
  {
    name: 'Ротор',
    number: 74,
    paint: 4,
    runs: [
      [
        tape(6, '003416b02466aaaa84bi6684i32i8pdpaa0248a88a8p6884'),
        tape(6, '003416b02466aaaa84bi4686i32k8pdpaa124aap88apaa64'),
      ],
      [
        tape(6, '002022822aa8aaa8pa88af2jheblm9oo77779595gged6i88bgpaaaa88ao'),
        tape(6, '00202082afaa86paddaa84gj90bh77ej99992h799e10aa8488888ffaa8h'),
      ],
      [
        tape(6, '0000000665bfaffa64apa8daagfk88ia220i6a888a8aa847egj737799o77999chb1979999975'),
        tape(6, '0000000425bfaffa64ana8faagfk86ia620i688a8aaaa449egj999977779999ehb19777o7o77'),
      ],
      [
        tape(6, '02102402gc97777eeh931h5f6agaa6a8k8f8kkb6aa8869999ee799b15148aaai8aakaaaai1'),
        tape(6, '02102402gc99993ech931h5k8agaa6akkff6kkb6aaa66779eee599b15146aaaaaaaaaaaak0'),
      ],
    ],
  },
  {
    name: 'Беркут',
    number: 96,
    paint: 1,
    runs: [
      [
        tape(6, '003414b0246a8aaa84bia8aai32i868aak188aaa8apa88a4'),
        tape(6, '00321440246apa8a82bi88a6i32i64aakk18pa8aa8a88a84'),
      ],
      [
        tape(6, '002020826faa66aadfaai6gh90bh77ee99992h797e10aa64aapa8aa8a80'),
        tape(6, '00202082afaa66aafda884gj90bh99e999992h999e10a6a4aaaaaa8aaa2'),
      ],
      [
        tape(6, '0000000225bfaffa84aaa8f8agik88ia820i688aaapaa627egj997979979997ehb1979799993'),
        tape(6, '0000000425bf8ffa64an88faagfka6iaa20i688aa8aa8627egj999979797999ehb197999j995'),
      ],
      [
        tape(5, '00223b22nnmg99999e979o777732d6affdg2d6pppfaaag2iaa8844l799779j9e730118aapffgk8aaaaaaapaa'),
        tape(6, '02102402gc97797eejj31h5d6agaa6a8k8f6kkb6aa8865g97ce779b5716886a8aaaaaaafi4'),
      ],
    ],
  },
];
