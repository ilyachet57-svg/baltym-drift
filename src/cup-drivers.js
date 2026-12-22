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
function tape(metres, sequence, commands = pedals) {
  const inputs = Array.from(sequence, (key) => commands[Number.parseInt(key, 36)]);
  return (distance) => inputs[Math.min(inputs.length - 1, Math.max(0, Math.floor(distance / metres)))];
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
        tape(6, '0001022l66f2faaaa66680gi66p11ppdn6a866ai1ii6ap26'),
        tape(6, '0001l6l41p48688n88k8danbbpp8821ii8888d8i684aa882'),
      ],
      [
        tape(6, '002220228aapa68aapppa6lcehjggoo97oo9og3773l448app26aappaaa0'),
        tape(6, '0212088aaaaag2iaaapap2n157o9o97555999777g1128a4a288apaa88a0'),
      ],
      [
        tape(6, '000413240128fgfaa8pp6468ddfkdii8d8ap81i6ap8a84937oo7eh0hh9o95o9997jb1oo99795'),
        tape(6, '0021l0l2270pfaiaafpaa812486apaaa6a8aap0lpaapaa4h77o99955e7j7ecg179o9o999heg0'),
      ],
      [
        tape(6, '002002002o53c359oj99oo720fa6868addaapa6648in0c9glo9j9o95l6a8882bi6faaaa820'),
        tape(6, '002004106m5h5c99o9oj951bpfaaaa8kifafb46paa62239je7h73111584aaaf8fp81iiaa80'),
      ],
    ],
  },
  {
    name: 'Ротор',
    number: 74,
    paint: 4,
    runs: [
      [
        tape(5, '0011p20020g26668ana6aaaallidaf68g0gi6d888bbiiaafaaap8dg1g0'),
        tape(6, '00011ka4b264a2aapa6466ag0gp8fg0d8apaaaa12i8dfpp4'),
      ],
      [
        tape(5, '0002222226afii288faaak8p6nng3m797ooh9c3399957999hocapfaaabgpapaaaa6af80'),
        tape(6, '0212048a6d82aa6ddk8paai179995heh31e399oo9918apaa8kg24aapaa0'),
      ],
      [
        tape(6, '00211n21ggl686dd4aaa6aap4d666a21ppfaaaaaig26a8lbj997l13h9ooj99o9ob1c9oo979b0'),
        tape(
          5,
          '000021l221m08akkani68884i4nda8p488fk202448aaaaaaa88fp4leec5532117999oo9oo9e91g17jo993lm59c20'
        ),
      ],
      [
        tape(6, '0022120l0477o9oejjoooml44daaada8k468afkiaaa8b7ehglooj9o38a8a12d4aaaaaakif0'),
        tape(6, '002212ggg2h199m99o9oo912aa8kki0ppaaaaa8apa14nl759h99c711l468kfab2iakaaa8i0'),
      ],
    ],
  },
  {
    name: 'Беркут',
    number: 96,
    paint: 1,
    runs: [
      [
        tape(6, '003414b0246a8aaa84bi6a86i12i8a688i1466aka6d88862'),
        tape(5, '00114bi01228aa82aaa288pflgn6a8pp21ii68bb888i488f8naaa8a840'),
      ],
      [
        tape(6, '002022228ka6n6pafifkaa0jjo0lm9779o99hb99o9la8pa8b2idfaaaaa0'),
        tape(6, '0020228d24a8aaa8paa8af2jheblm9oo77779795gged6kp8bgnaaaaaaa0'),
      ],
      [
        tape(
          5,
          '000021ll1li4g24486488aaaan44684ppaal11ppfpaaapg8kakp88b2ooo97l2oo9eo9oo9999e9glh9999o779o7b0'
        ),
        tape(6, '0021b1n63mp62aan88pppp8pi46dd8pp2gi48fa88di8ggi1975211ojo9o9o9e972o799959c17'),
      ],
      [
        tape(6, '02102402gc99997eeh931h5d6agaa6a8k8f6ikb6aa8667999ee779b15148a4aaaaaaakkai0'),
        tape(5, '00024201002go9o9oe9ojo97ooo4f88fg248aaapp68na8i8df4l64l39977om5597o568kappablna8aaaaadi0'),
      ],
    ],
  },
];
