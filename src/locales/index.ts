// Une langue par fichier, sous l'étiquette BCP 47 que Kavita propose (nb_NO → nb, pt_PT → pt).
import type { Messages } from './types';
import ar from './ar.json';
import asm from './as.json';
import ca from './ca.json';
import cs from './cs.json';
import da from './da.json';
import de from './de.json';
import el from './el.json';
import en from './en.json';
import es from './es.json';
import est from './et.json';
import fa from './fa.json';
import fi from './fi.json';
import fr from './fr.json';
import ga from './ga.json';
import he from './he.json';
import hi from './hi.json';
import hr from './hr.json';
import hu from './hu.json';
import ind from './id.json';
import it from './it.json';
import ja from './ja.json';
import ko from './ko.json';
import lt from './lt.json';
import lv from './lv.json';
import ms from './ms.json';
import nb from './nb.json';
import nl from './nl.json';
import pl from './pl.json';
import pt from './pt.json';
import ptBR from './pt-BR.json';
import ru from './ru.json';
import sk from './sk.json';
import sl from './sl.json';
import sv from './sv.json';
import ta from './ta.json';
import te from './te.json';
import th from './th.json';
import tr from './tr.json';
import uk from './uk.json';
import vi from './vi.json';
import zhHans from './zh-Hans.json';
import zhHant from './zh-Hant.json';

export const fallback: Messages = en;

export const catalog: Record<string, Messages> = {
  ar: ar,
  as: asm,
  ca: ca,
  cs: cs,
  da: da,
  de: de,
  el: el,
  en: en,
  es: es,
  et: est,
  fa: fa,
  fi: fi,
  fr: fr,
  ga: ga,
  he: he,
  hi: hi,
  hr: hr,
  hu: hu,
  id: ind,
  it: it,
  ja: ja,
  ko: ko,
  lt: lt,
  lv: lv,
  ms: ms,
  nb: nb,
  nl: nl,
  pl: pl,
  pt: pt,
  'pt-BR': ptBR,
  ru: ru,
  sk: sk,
  sl: sl,
  sv: sv,
  ta: ta,
  te: te,
  th: th,
  tr: tr,
  uk: uk,
  vi: vi,
  'zh-Hans': zhHans,
  'zh-Hant': zhHant,
};
