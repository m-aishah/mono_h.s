import { Dot } from "@/components/dot";
import { reveal, settle } from "../reveal";
import styles from "./feelings.module.css";

const OPENING = "You know the days when your outfit just works?";
const PROMISE = "We make clothes for every day to feel like that";
const FEELINGS = [
  "You walk a little taller",
  "You feel confident",
  "You feel like yourself",
];

const WEB = {
  opening: reveal({ from: 3.12, until: 4.07 }),
  feelings: [4.35, 4.62, 4.89].map((from) => reveal({ from, until: 5.47 })),
  promise: reveal({ from: 5.75, until: 6.52 }),
};

const PHONE = {
  opening: settle({ from: 3.2, until: 4.06 }),
  feelings: [4.3, 4.58, 4.9].map((from) => settle({ from, until: 5.5 })),
  promise: settle({ from: 5.77, length: 0.44 }),
};

export function Feelings({ phone }: { phone: boolean }) {
  const motion = phone ? PHONE : WEB;
  return (
    <>
      <section className={`scene ${styles.feelings}`}>
        <div data-fit>
          <p style={motion.opening}>{OPENING}</p>
        </div>
      </section>
      <section className={`scene ${styles.feelings}`}>
        <div data-fit className={styles.list}>
          {FEELINGS.map((feeling, i) => (
            <p key={feeling} style={motion.feelings[i]}>
              {feeling}
              <Dot />
            </p>
          ))}
        </div>
      </section>
      <section data-scene="feelings" className={`scene ${styles.feelings}`}>
        <div data-fit>
          <p style={motion.promise}>
            {PROMISE}
            <Dot />
          </p>
        </div>
      </section>
    </>
  );
}
