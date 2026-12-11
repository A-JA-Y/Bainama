"use client";

import { useRef, useState, useSyncExternalStore } from "react";
import Form from "next/form";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { LoaderCircle, MapPin, Mic, Search } from "lucide-react";
import SparkleIcon from "@/components/site/SparkleIcon";
import { MAX_QUERY_LENGTH } from "@/lib/search";

const noop = () => () => {};
const speechApi = () => window.SpeechRecognition || window.webkitSpeechRecognition || null;

/**
 * The "just ask" search box: type or speak a question in English, Hindi or Hinglish.
 *
 * On its own it is a plain form that opens /search?q=... (it works without JavaScript).
 * On the search page, pass `value`, `onChange` and `onAsk` and it reports the question
 * instead of navigating.
 *
 * tone "hero" is the white bar on the home page. Give it `cities` ([{ slug, name }])
 * and it adds a city picker in front of the question; the search page reads the
 * choice from the `city` field.
 */
export default function AskBar({ id = "ask", value, onChange, onAsk, busy = false, defaultValue = "", placeholder = "Ask: Noida mein 3 BHK, 3 crore tak", examples = [], tone = "light", cities = [] }) {
  const router = useRouter();
  const [inner, setInner] = useState(defaultValue);
  const [listening, setListening] = useState(false);
  const recognition = useRef(null);
  const cityField = useRef(null);
  const canSpeak = useSyncExternalStore(noop, () => Boolean(speechApi()), () => false);
  const text = value ?? inner;
  const hero = tone === "hero";

  const setText = (next) => {
    setInner(next);
    onChange?.(next);
  };
  const ask = (question) => {
    const q = question.trim();
    if (onAsk) {
      onAsk(q);
      return;
    }
    const city = cityField.current?.value || "";
    if (q || city) router.push(`/search?q=${encodeURIComponent(q)}${city ? `&city=${encodeURIComponent(city)}` : ""}`);
  };

  function speak() {
    if (recognition.current) {
      recognition.current.stop();
      return;
    }
    const Recognition = speechApi();
    if (!Recognition) return;
    const session = new Recognition();
    let heard = "";
    // Indian English recognition copes with Hinglish; a Hindi browser gets Hindi.
    session.lang = /^hi\b/i.test(navigator.language || "") ? "hi-IN" : "en-IN";
    session.interimResults = true;
    session.onresult = (event) => {
      heard = Array.from(event.results, (result) => result[0].transcript).join(" ").slice(0, MAX_QUERY_LENGTH);
      setText(heard);
    };
    session.onerror = () => {};
    session.onend = () => {
      recognition.current = null;
      setListening(false);
      if (heard.trim()) ask(heard);
    };
    recognition.current = session;
    setListening(true);
    try {
      session.start();
    } catch {
      recognition.current = null;
      setListening(false);
    }
  }

  return (
    <div className={`ask ask--${tone}`}>
      <search>
        <Form
          action="/search"
          className="ask__form"
          onSubmit={(event) => {
            if (!onAsk) return; // a plain form: the browser (or Next.js) opens /search?q=...
            event.preventDefault();
            ask(text);
          }}
        >
          <div className="ask__field">
            {cities.length ? (
              <label className="ask__city">
                <MapPin size={18} strokeWidth={1.75} aria-hidden="true" />
                <span className="visually-hidden">City</span>
                <select name="city" ref={cityField} defaultValue="">
                  <option value="">All cities</option>
                  {cities.map((city) => (
                    <option key={city.slug} value={city.slug}>
                      {city.name}
                    </option>
                  ))}
                </select>
              </label>
            ) : null}
            <Search className="ask__icon" size={20} strokeWidth={1.75} aria-hidden="true" />
            <label className="visually-hidden" htmlFor={id}>
              Search property
            </label>
            <input
              id={id}
              name="q"
              type="search"
              value={text}
              onChange={(event) => setText(event.target.value)}
              maxLength={MAX_QUERY_LENGTH}
              autoComplete="off"
              enterKeyHint="search"
              placeholder={placeholder}
            />
            {canSpeak ? (
              <button type="button" className={`ask__mic${listening ? " is-on" : ""}`} onClick={speak} aria-pressed={listening} aria-label={listening ? "Stop listening" : "Speak your search"} title={listening ? "Stop listening" : "Speak your search"}>
                <Mic size={20} strokeWidth={1.75} aria-hidden="true" />
              </button>
            ) : null}
            <button type="submit" className="btn btn--gold ask__go" aria-label="Search" disabled={busy}>
              {busy ? <LoaderCircle className="ask__spin" size={18} aria-hidden="true" /> : hero ? <SparkleIcon size={14} /> : <Search size={18} aria-hidden="true" />}
              <span>{hero ? "Ask" : "Search"}</span>
            </button>
          </div>
        </Form>
      </search>
      {examples.length ? (
        <p className="ask__try">
          <span>Try:</span>
          {examples.map((example) =>
            onAsk ? (
              <button
                key={example}
                type="button"
                onClick={() => {
                  setText(example);
                  ask(example);
                }}
              >
                {example}
              </button>
            ) : (
              <Link key={example} href={`/search?q=${encodeURIComponent(example)}`} prefetch={false}>
                {example}
              </Link>
            ),
          )}
        </p>
      ) : null}
    </div>
  );
}
