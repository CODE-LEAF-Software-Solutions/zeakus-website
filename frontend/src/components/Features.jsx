import {
  Award,
  BriefcaseBusiness,
  CalendarDays,
  GraduationCap,
  Monitor,
  Rocket,
  ShieldCheck,
  Sparkles,
  ArrowUpRight,
} from "lucide-react";

import { Reveal } from "./shared";
import { useCms } from "../lib/cms";
import "../styles/Features.css";

const ICONS = {
  GraduationCap,
  CalendarDays,
  Rocket,
  Award,
  Monitor,
  BriefcaseBusiness,
  ShieldCheck,
  Sparkles,
};

export default function Features() {
  const { getList } = useCms();
  const items = getList("features");

  return (
    <section className="features" id="features">
      <div className="container features-container">
        <div className="features-grid">
          {items.map((item, index) => {
            const Icon = ICONS[item.iconKey] || GraduationCap;

            return (
              <Reveal
                key={item.id || item.title}
                delay={index * 0.12}
                className="feature"
              >
                <div className={`f-icon ${item.color || "purple"}`}>
                  <Icon size={18} strokeWidth={2.4} />
                </div>

                <div className="feature-content">
                  <h3>
                    {item.title}
                    <ArrowUpRight size={13} />
                  </h3>

                  <p>{item.text}</p>
                </div>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}