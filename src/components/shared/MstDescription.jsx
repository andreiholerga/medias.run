import { Link } from "react-router-dom";

// Descrierea completă a Mediaș Summer Trails 2027, formatată pentru secțiunea "Despre".

const ACCENT = "#ff751f";

const PROBES = [
  {
    name: "Family Run",
    km: "1,4 km",
    tagline: "Mișcare în familie, bucurie împreună!",
    gain: null,
    text: [
      "O probă dedicată familiilor și celor care vor să descopere atmosfera evenimentului într-un mod relaxat și distractiv.",
      "Nu contează viteza, timpul sau clasamentul. Contează să fim împreună și să transformăm mișcarea într-o experiență frumoasă.",
    ],
  },
  {
    name: "Cursa Scurtă",
    km: "6,5 km",
    tagline: "Pentru toți alergătorii!",
    gain: "+155 m",
    text: [
      "Prima provocare pentru cei care vor să se bucure de alergare, natură și atmosfera unui eveniment sportiv.",
      "Potrivită atât pentru alergătorii aflați la început de drum, cât și pentru cei care își doresc o cursă dinamică și accesibilă.",
    ],
  },
  {
    name: "Cursa Celor Ambițioși",
    km: "12 km",
    tagline: "Pentru cei care vor mai mult!",
    gain: "+348 m",
    text: [
      "O provocare pentru alergătorii care își doresc să își testeze pregătirea, să își depășească limitele și să se bucure de o experiență autentică de trail running.",
    ],
  },
  {
    name: "Cursa Regina",
    km: "24 km",
    tagline: "Provocarea celor curajoși!",
    gain: "+684 m",
    text: [
      "Proba dedicată alergătorilor care caută o provocare adevărată. Mai multă distanță, mai mult efort, mai multă determinare și satisfacția unei experiențe pe măsură.",
    ],
  },
];

const BENEFITS = [
  "O comunitate deschisă și prietenoasă.",
  "Probe pentru niveluri diferite de pregătire.",
  "O experiență de alergare în mijlocul naturii.",
  "Încurajări și energie de la start până la sosire.",
  "O ocazie de a-ți depăși propriile limite.",
  "O experiență în care fiecare participant contează.",
];

const ORGS = [
  {
    name: "Centrul Terapeutic Pruncul Isus Mediaș",
    text: "Un loc în care copiii beneficiază de sprijin terapeutic și de intervenții adaptate nevoilor lor.",
  },
  {
    name: "Asociația Sfântul Casian",
    text: "O organizație implicată în sprijinirea copiilor cu dizabilități și a familiilor acestora prin activități și servicii de suport.",
  },
];

function Section({ title, children }) {
  return (
    <section>
      <h3 className="font-display text-xl md:text-2xl font-black uppercase leading-[1.15] md:leading-[1.2] text-ink mb-3 pl-3 border-l-4" style={{ borderColor: ACCENT }}>
        {title}
      </h3>
      <div className="space-y-4">{children}</div>
    </section>
  );
}

export default function MstDescription() {
  return (
    <div className="space-y-10 text-ink/75 leading-relaxed">
      {/* PREVIEW: slogan + introducere */}
      <div className="space-y-4">
        <p className="font-display text-2xl md:text-3xl font-black uppercase leading-[1.15] md:leading-[1.2] text-ink">
          Tu vii pentru cursă. <span style={{ color: ACCENT }}>Pleci cu o poveste!</span>
        </p>
        <p>
          O zi de alergare, natură, prietenie și experiențe frumoase. Un eveniment care aduce
          împreună alergători experimentați, oameni aflați la început de drum, familii și pe toți
          cei care cred că mișcarea ne apropie.
        </p>
        <p>
          Mediaș Summer Trails nu este doar o competiție de alergare. Este o invitație de a
          descoperi Mediașul, de a petrece timp în natură, de a-ți depăși propriile limite și de a
          face parte dintr-o comunitate care construiește lucruri frumoase împreună.
        </p>
        <p className="font-semibold text-ink">
          Tu alegi distanța. Tu îți stabilești provocarea. Noi construim experiența!
        </p>
      </div>

      <Section title="Despre eveniment">
        <p>
          Mediaș Summer Trails este un eveniment dedicat alergării și mișcării în aer liber,
          organizat într-un cadru care îmbină natura, provocarea sportivă și spiritul comunitar.
        </p>
        <p>
          Ne dorim să aducem la Mediaș alergători din întreaga țară, să promovăm frumusețea zonei
          și să oferim fiecărui participant o experiență memorabilă, indiferent de nivelul său de
          pregătire.
        </p>
        <p>
          Am gândit patru probe, astfel încât fiecare să își poată găsi propria provocare: de la o
          experiență sportivă în familie până la o cursă care îți testează rezistența și ambiția.
        </p>
        <p>
          Credem în competiție, dar mai ales în bucuria de a participa. În încurajări, în prietenii
          noi, în oamenii care te așteaptă la sosire și în satisfacția de a spune:{" "}
          <strong className="text-ink">AM REUȘIT!</strong>
        </p>
      </Section>

      <Section title="Ce probe și distanțe include MST 2027?">
        <p className="font-semibold text-ink">Patru probe. Patru experiențe. Un singur eveniment!</p>
        <div className="grid sm:grid-cols-2 gap-4">
          {PROBES.map((p) => (
            <div key={p.name} className="bg-white border border-ink/10 p-5">
              <div className="flex items-baseline justify-between gap-3 mb-1">
                <h4 className="font-display text-lg font-black uppercase leading-tight text-ink">{p.name}</h4>
                <span className="font-mono font-bold shrink-0" style={{ color: ACCENT }}>
                  {p.km}
                </span>
              </div>
              <p className="font-semibold text-ink text-sm mb-2">{p.tagline}</p>
              <div className="space-y-2 text-sm">
                {p.text.map((t) => (
                  <p key={t}>{t}</p>
                ))}
              </div>
              {p.gain && (
                <p className="font-mono text-xs text-ink/50 mt-3">Diferență de nivel: {p.gain}</p>
              )}
            </div>
          ))}
        </div>
        <p className="text-xs text-ink/50">Diferențele de nivel sunt cele planificate pentru probe.</p>
      </Section>

      <Section title="Mai mult decât o cursă">
        <p className="font-semibold text-ink">La Mediaș Summer Trails nu vii doar să alergi.</p>
        <p>
          Vii să te întâlnești cu prietenii, să cunoști oameni noi, să descoperi locuri, să te
          bucuri de natură și să trăiești atmosfera unui eveniment construit în jurul pasiunii
          pentru mișcare.
        </p>
        <p className="font-semibold text-ink">Vei găsi:</p>
        <ul className="list-disc pl-5 space-y-1.5">
          {BENEFITS.map((b) => (
            <li key={b} className="marker:text-[#ff751f]">
              {b}
            </li>
          ))}
        </ul>
        <p>Nu trebuie să fii cel mai rapid. Nu trebuie să câștigi un podium.</p>
        <p>Trebuie doar să vii, să participi și să te bucuri de experiență.</p>
        <p className="font-display text-xl font-black uppercase leading-[1.15] text-ink">
          La MST câștigi indiferent de locul pe care termini!
        </p>
      </Section>

      {/* CAUZA */}
      <section className="bg-ink text-paper p-6 md:p-8">
        <span
          className="inline-block text-ink text-xs font-display font-bold tracking-[0.3em] uppercase px-3 py-1.5 mb-4"
          style={{ backgroundColor: ACCENT }}
        >
          Aleargă și fă bine!
        </span>
        <h3 className="font-display text-2xl md:text-3xl font-black uppercase leading-[1.15] md:leading-[1.2] mb-4">
          10% din taxa ta de înscriere <span style={{ color: ACCENT }}>susține Bursele Specialiștilor</span>
        </h3>
        <div className="space-y-4 text-paper/80">
          <p>
            Credem că sportul poate schimba vieți. Iar atunci când pasiunea pentru mișcare se
            întâlnește cu dorința de a face bine, rezultatul poate fi mult mai mare decât o simplă
            competiție.
          </p>
          <p>
            Mediaș Summer Trails 2027 își asumă și o componentă socială importantă. 10% din taxele
            de înscriere vor fi direcționate către proiectul{" "}
            <Link to="/bursele-specialistilor" className="underline text-[#ff751f] hover:text-paper">
              „Bursele Specialiștilor”
            </Link>
            .
          </p>
          <p>
            Prin această inițiativă susținem specialiștii care lucrează zi de zi cu copiii cu
            dizabilități și autism, contribuind la continuitatea terapiilor și la dezvoltarea
            serviciilor de care acești copii au nevoie.
          </p>
          <p className="font-semibold text-paper">
            Proiectul sprijină activitatea celor două organizații partenere:
          </p>
          <div className="grid sm:grid-cols-2 gap-3">
            {ORGS.map((o) => (
              <div key={o.name} className="border border-paper/20 p-4">
                <p className="font-display font-bold uppercase leading-tight text-paper mb-1">{o.name}</p>
                <p className="text-sm text-paper/70">{o.text}</p>
              </div>
            ))}
          </div>
          <p>
            Prin{" "}
            <Link to="/bursele-specialistilor" className="underline text-[#ff751f] hover:text-paper">
              Bursele Specialiștilor
            </Link>{" "}
            ne dorim să oferim sprijin financiar terapeuților, să încurajăm continuitatea activității
            lor și să contribuim la accesul copiilor la terapiile necesare.
          </p>
          <div className="flex items-center gap-4 border-y border-paper/15 py-4">
            <span className="font-mono text-3xl md:text-4xl font-bold shrink-0" style={{ color: ACCENT }}>
              30.000 LEI
            </span>
            <p className="text-sm">Ne propunem să contribuim cu acest buget pentru proiect.</p>
          </div>
          <p className="font-semibold text-paper">De ce facem asta?</p>
          <p>
            Pentru că în spatele fiecărui copil care progresează există oameni care muncesc, se
            implică și cred în potențialul lui. Iar acești oameni merită susținuți!
          </p>
          <p className="font-display text-lg font-bold uppercase leading-snug text-paper">
            Tu alergi pentru tine. Prin participarea ta, ajuți și pe altcineva să meargă mai departe.
          </p>
        </div>
      </section>

      <Section title="Mediaș – descoperă, aleargă, explorează!">
        <p>
          Mediaș Summer Trails este și o invitație de a descoperi Mediașul și împrejurimile sale.
        </p>
        <p>
          Ne dorim să aducem în atenția participanților frumusețea zonei, natura, peisajele și
          potențialul turistic al comunității noastre.
        </p>
        <p>
          Un eveniment sportiv poate fi și o ocazie de a descoperi un oraș, de a petrece un weekend
          diferit și de a reveni cu amintiri frumoase.
        </p>
        <p>
          Ne dorim ca participanții să nu plece din Mediaș doar cu o medalie, ci și cu dorința de a
          reveni.
        </p>
      </Section>

      <Section title="Cine organizează?">
        <p>
          Evenimentul este organizat de{" "}
          <strong className="text-ink">Asociația Binderbubi Run &amp; Hike</strong>, o organizație
          construită în jurul pasiunii pentru mișcare, sport, natură și implicare în comunitate.
        </p>
        <p>
          Credem în puterea oamenilor de a construi împreună. Promovăm alergarea, drumețiile și
          activitățile sportive, susținem inițiativele locale și ne implicăm în proiecte cu impact
          social.
        </p>
        <p>
          Mediaș Summer Trails este una dintre inițiativele prin care ne dorim să aducem împreună
          sportul, comunitatea și responsabilitatea socială.
        </p>
        <p>
          Pentru că un eveniment reușit nu se măsoară doar în numărul participanților, ci și în
          experiențele create și în binele pe care îl lasă în urmă.
        </p>
      </Section>

      {/* ÎNCHEIERE */}
      <section className="text-center border-t border-ink/15 pt-8">
        <h3 className="font-display text-2xl md:text-3xl font-black uppercase leading-[1.15] md:leading-[1.2] text-ink mb-3">
          Fii parte din <span style={{ color: ACCENT }}>poveste!</span>
        </h3>
        <p className="mb-3">
          Patru probe. Sute de participanți. O comunitate. O cauză care merită susținută.
        </p>
        <p className="mb-3">
          Fie că alergi 1,4 km, 6,5 km, 12 km sau 24 km, locul tău este la Mediaș Summer Trails!
        </p>
        <p className="mb-6">
          Alege-ți provocarea, pregătește-ți echipamentul și vino să construim împreună o experiență
          de neuitat.
        </p>
        <p className="font-display text-xl font-black uppercase text-ink mb-6">
          MST 2027 – Tu ești evenimentul!
        </p>
        <p className="text-sm text-ink/60">
          Organizator: Asociația Binderbubi Run &amp; Hike
          <br />
          Website:{" "}
          <Link to="/" className="underline" style={{ color: ACCENT }}>
            medias.run
          </Link>
          <br />
          Contact:{" "}
          <a href="mailto:medias.run@gmail.com" className="underline" style={{ color: ACCENT }}>
            medias.run@gmail.com
          </a>
        </p>
      </section>
    </div>
  );
}
