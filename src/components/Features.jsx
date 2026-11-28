import {
  GraduationCap,
  CalendarDays,
  Rocket,
  ArrowUpRight,
} from "lucide-react";

import { Reveal } from "./shared";
import "../styles/Features.css";

const items = [
  {
    icon: GraduationCap,
    title: "4 Programmes",
    text: "Explore industry-ready professional diploma & degree courses geared for immediate workforce entry.",
    color: "purple",
  },
  {
    icon: CalendarDays,
    title: "Flexible Modes",
    text: "Full-time weekday cohorts, evening sessions, and weekend hybrid workshops fitted to working schedules.",
    color: "pink",
  },
  {
    icon: Rocket,
    title: "Career Guidance",
    text: "Comprehensive 1-on-1 mentorship, resume clinics, corporate internships, and structured placement support.",
    color: "orange",
  },
];

export default function Features() {
  return (
    <section className="features" id="features">
      <div className="container features-container">

        <div className="features-grid">

          {items.map((item, index) => {
            const Icon = item.icon;

            return (
              <Reveal
                key={item.title}
                delay={index * 0.12}
                className="feature"
              >
                <div className={`f-icon ${item.color}`}>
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