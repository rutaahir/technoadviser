import React, { useEffect } from "react";
import {
  ArrowRight,
  Box,
  Check,
  Code2,
  Cpu,
  Flame,
  Gamepad2,
  Globe,
  Layers,
  LockOpen,
  Palette,
  Plug,
  Rocket,
  ShoppingBag,
  Smartphone,
  Sparkles,
  TrendingUp,
  Users,
  Wallet,
  Zap,
} from "lucide-react";

const KEY_FEATURES = [
  {
    icon: Layers,
    title: "Single Codebase for Multiple Platforms",
    paragraphs: [
      "One of the primary features of Flutter is that developers can write a single codebase and deploy it to multiple platforms (iOS, Android, Web, Desktop). This significantly reduces development time and effort, as changes made to the code apply to all supported platforms simultaneously.",
    ],
  },
  {
    icon: Flame,
    title: "Fast Development with Hot Reload",
    paragraphs: [
      "Hot Reload allows developers to instantly see changes made in the code without needing to restart the app. This helps developers quickly iterate and test new features, bug fixes, and UI changes.",
    ],
  },
  {
    icon: Zap,
    title: "High-Performance Applications",
    paragraphs: [
      "Flutter applications are compiled directly into native machine code, which results in excellent performance. Unlike other cross-platform frameworks, Flutter doesn’t rely on web views or native bridges, making it faster and more responsive, especially for UI-intensive apps.",
    ],
  },
  {
    icon: Palette,
    title: "Rich User Interface (UI) Design",
    paragraphs: [
      "Flutter provides a wide range of customizable widgets that adhere to both Material Design (for Android) and Cupertino (for iOS). These pre-built widgets allow developers to create beautiful, complex UIs that provide a consistent user experience across platforms.",
      "Flutter also supports animations and transitions, helping developers build smooth and interactive UI experiences.",
    ],
  },
  {
    icon: Rocket,
    title: "Native-Like Performance",
    paragraphs: [
      "Since Flutter compiles directly to native code (using Dart), the applications created with Flutter perform similarly to native apps in terms of responsiveness and speed.",
    ],
  },
  {
    icon: Plug,
    title: "Access to Native Features",
    paragraphs: [
      "Flutter allows developers to access native device features (camera, GPS, sensors, etc.) using a wide range of plugins. These plugins enable Flutter apps to interact with hardware and services on the host device without needing platform-specific code.",
    ],
  },
  {
    icon: Sparkles,
    title: "Customizable Widgets",
    paragraphs: [
      "Flutter allows developers to access native device features (camera, GPS, sensors, etc.) using a wide range of plugins. These plugins enable Flutter apps to interact with hardware and services on the host device without needing platform-specific code.",
    ],
  },
  {
    icon: LockOpen,
    title: "Open-Source and Free",
    paragraphs: [
      "Flutter is free to use and open-source, which means it is constantly being improved by the community and Google. Developers can modify the framework to meet their needs and contribute to the ecosystem.",
    ],
  },
];

const COMPONENTS = [
  {
    num: "01",
    icon: Code2,
    title: "Dart Programming Language",
    text: "Dart is the programming language used to develop Flutter apps. Dart is an object-oriented, class-based language with features like async programming, which is particularly useful for building smooth, responsive applications.",
  },
  {
    num: "02",
    icon: Cpu,
    title: "Flutter Engine",
    text: "The Flutter engine is responsible for rendering the UI of the app, handling gestures, and managing the communication between the framework and native code. It uses the Skia graphics engine, which ensures smooth rendering of the UI across platforms.",
  },
  {
    num: "03",
    icon: Layers,
    title: "Flutter Framework",
    text: "The Flutter framework provides a set of pre-built widgets, as well as tools for building custom widgets, managing state, handling routing, and more. It follows a reactive programming model, where the UI updates automatically when the underlying data changes.",
  },
  {
    num: "04",
    icon: Box,
    title: "Flutter SDK (Software Development Kit)",
    text: "The Flutter SDK includes the core libraries, widgets, and tools required for app development. It also comes with a rich set of tools for debugging, testing, and building Flutter apps.",
  },
  {
    num: "05",
    icon: Smartphone,
    title: "Widgets",
    text: "Widgets are the building blocks of Flutter apps. Everything, including the layout, buttons, text, and images, is created using widgets. Flutter offers two main types of widgets:",
    subItems: [
      "1. Stateless Widgets : These widgets do not maintain any state (e.g., text, icons).",
      "2. Stateful Widgets : These widgets can change over time, maintaining their internal state (e.g., a form with user input).",
    ],
  },
];

const BENEFITS = [
  {
    icon: Globe,
    title: "Cross-Platform Development",
    text: "Flutter’s ability to create applications for Android, iOS, Web, and desktop platforms using a single codebase is one of its biggest advantages. This reduces development time and resources compared to developing separate native apps for each platform.",
  },
  {
    icon: Rocket,
    title: "Faster Time to Market",
    text: "By writing a single codebase, developers can release the app simultaneously on multiple platforms. The Hot Reload feature further speeds up the development process, enabling quick iterations and bug fixes.",
  },
  {
    icon: Palette,
    title: "Customizable and Beautiful UIs",
    text: "Flutter allows for high flexibility in UI design with a rich set of customizable widgets, ensuring that apps can have a unique look and feel across platforms. You can also implement complex animations and transitions with ease.",
  },
  {
    icon: Wallet,
    title: "Cost-Effective",
    text: "Flutter reduces costs since developers don’t need to create separate apps for each platform. The same team can work on both the Android and iOS versions, maintaining and updating them in sync.",
  },
  {
    icon: Users,
    title: "Active Community and Google Support",
    text: "Flutter has an active community and is backed by Google, which means continuous improvements and an extensive ecosystem of packages and plugins. Developers can easily find resources, libraries, and support.",
  },
  {
    icon: Plug,
    title: "Access to Native APIs",
    text: "Flutter provides access to native APIs using platform channels and plugins, making it possible to integrate advanced features like geolocation, camera access, and storage, just as with native development.",
  },
  {
    icon: TrendingUp,
    title: "Native-Like Performance",
    text: "Unlike other frameworks that use a bridge to interact with native components, Flutter’s direct compilation to native code ensures high performance, making apps feel fluid and responsive.",
  },
];

const CHALLENGES = [
  {
    label: "Limited Web and Desktop Support",
    text: "While Flutter Web and Flutter Desktop are evolving, they are still not as mature or widely adopted as Flutter’s mobile capabilities. Developers may encounter limitations in features and performance on these platforms.",
  },
  {
    label: "Larger App Size",
    text: "Flutter apps tend to have a larger file size compared to native apps. This is because Flutter includes its engine and framework in the app package.",
  },
  {
    label: "Learning Curve",
    text: "Although Dart is a relatively simple language, it might require some learning for developers who are accustomed to other languages like JavaScript, Java, or Swift. The Flutter framework also requires developers to familiarize themselves with its widget-based approach.",
  },
  {
    label: "Plugin and Library Support",
    text: "While Flutter has a growing ecosystem of plugins, it may not have as many plugins as native platforms, especially for specialized or newer features. However, the Flutter community is actively contributing to the development of new plugins.",
  },
];

const USE_CASES = [
  {
    icon: ShoppingBag,
    label: "E-commerce Apps",
    text: "Building cross-platform shopping apps with features like user authentication, payments, and personalized recommendations.",
  },
  {
    icon: Users,
    label: "Social Media Apps",
    text: "Creating apps that require smooth interactions and a rich user experience, such as social networking platforms, photo-sharing apps, and messaging apps.",
  },
  {
    icon: Layers,
    label: "Productivity Apps",
    text: "Developing task management apps, note-taking apps, and other productivity tools that need to be consistent across different platforms.",
  },
  {
    icon: Gamepad2,
    label: "Gaming Apps",
    text: "Building 2D games and interactive experiences with smooth animations.",
  },
  {
    icon: Smartphone,
    label: "Business Apps",
    text: "Developing apps for enterprises, such as customer management, internal communication, and other business functionalities.",
  },
];

export const FlutterServiceSection: React.FC = () => {
  useEffect(() => {
    document.title =
      "Flutter Devlopment - TECHNOADVISER TECHNOLOGIES PRIVATE LIMITED - IT Company, IT Consulting, Software Company, Web Development, Mobile App Development, IT Solution, SEO, Digital Marketing, Business Consultancy, Branding & Promotion";
  }, []);

  return (
    <section id="ta-srv-flutter" className="ta-fl-page">
      {/* 1. Layered Video Hero */}
      <div className="ta-fl-hero">
        <video
          data-fl-hero-video
          src="/videos/mobile_application.mp4"
          autoPlay
          muted
          loop
          playsInline
          className="ta-fl-hero-video"
        />
        <div className="ta-fl-hero-scrim" aria-hidden="true" />
        <div className="ta-fl-hero-dots" aria-hidden="true" />

        <div className="ta-fl-inner ta-fl-hero-grid">
          <div data-fl-hero-copy className="ta-fl-hero-copy">
            <div className="ta-erp-badge">
              <span className="ta-erp-badge-dot" aria-hidden="true" />
              <span>Mobile Application · Cross-Platform</span>
            </div>

            <div className="ta-script" style={{ fontSize: 22, color: "#F26A1B", marginTop: 12 }}>
              Google UI Framework
            </div>

            <h1 className="ta-fl-title">Flutter mobile applications</h1>

            <p className="ta-fl-lead">
              A Flutter application is a mobile, web, or desktop application developed using
              Flutter, an open-source UI framework created by Google. Flutter allows developers to
              build high-performance, natively compiled applications from a single codebase that can
              run on multiple platforms, including Android, iOS, Web, and Desktop (Windows, macOS,
              Linux). It uses the Dart programming language and provides a rich set of pre-designed
              widgets and tools for building visually appealing and responsive applications.
            </p>

            <div className="ta-fl-hero-actions">
              <a href="/contact-us" data-magnetic className="ta-btn-primary ta-cta-glow">
                <span>Enquiry Us</span>
                <ArrowRight className="w-4 h-4" />
              </a>
            </div>
          </div>

          <div data-fl-hero-visual className="ta-fl-hero-visual">
            <div className="ta-fl-visual-aura" aria-hidden="true" />
            <img
              src="/client/hero/hero-mobile-apps.png"
              alt="Flutter mobile applications"
              className="ta-fl-hero-img ta-float-slow"
            />
          </div>
        </div>
      </div>

      {/* 2. Key Features of a Flutter Application (#FFFFFF) */}
      <div className="ta-fl-band ta-fl-band-white">
        <div className="ta-fl-inner">
          <div data-fl-head className="ta-fl-sec-head">
            <div className="ta-script" style={{ fontSize: 22, color: "#F26A1B" }}>
              Core Capabilities
            </div>
            <h2>
              Key Features of a <span className="ta-shimmer-text">Flutter Application</span>
            </h2>
          </div>

          <div className="ta-fl-features-grid">
            {KEY_FEATURES.map((feat, idx) => {
              const IconComp = feat.icon;
              return (
                <article
                  key={`${feat.title}-${idx}`}
                  data-fl-card
                  data-ta-tilt
                  className="ta-fl-feature-card"
                >
                  <div data-ta-glare className="ta-glare-layer" />
                  <div className="ta-fl-feat-ico">
                    <IconComp className="w-5 h-5 text-[#F26A1B]" />
                  </div>
                  <h3>{feat.title}</h3>
                  {feat.paragraphs.map((p, pIdx) => (
                    <p key={pIdx}>{p}</p>
                  ))}
                </article>
              );
            })}
          </div>
        </div>
      </div>

      {/* 3. Components of a Flutter Application (#FFF9F4 Timeline + Visual Split) */}
      <div className="ta-fl-band ta-fl-band-cream">
        <div className="ta-fl-inner">
          <div data-fl-head className="ta-fl-sec-head">
            <div className="ta-script" style={{ fontSize: 22, color: "#F26A1B" }}>
              Architecture Stack
            </div>
            <h2>
              Components of a <span className="ta-shimmer-text">Flutter Application</span>
            </h2>
          </div>

          <div className="ta-fl-timeline">
            {COMPONENTS.map((comp) => {
              const CompIcon = comp.icon;
              return (
                <div key={comp.num} data-fl-step className="ta-fl-step-card">
                  <div className="ta-fl-step-badge">{comp.num}</div>
                  <div className="ta-fl-step-body">
                    <div className="ta-fl-step-head">
                      <span className="ta-fl-step-ico">
                        <CompIcon className="w-4 h-4 text-[#F26A1B]" />
                      </span>
                      <h3>{comp.title}</h3>
                    </div>
                    <p>{comp.text}</p>
                    {comp.subItems && (
                      <div className="ta-fl-widgets-sub">
                        {comp.subItems.map((sub) => (
                          <div key={sub} className="ta-fl-widget-pill">
                            {sub}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* 4. Benefits of a Flutter Application (#FFFFFF Cards) */}
      <div className="ta-fl-band ta-fl-band-white">
        <div className="ta-fl-inner">
          <div data-fl-head className="ta-fl-sec-head">
            <div className="ta-script" style={{ fontSize: 22, color: "#F26A1B" }}>
              Business Value
            </div>
            <h2>
              Benefits of a <span className="ta-shimmer-text">Flutter Application</span>
            </h2>
          </div>

          <div className="ta-fl-benefits-grid">
            {BENEFITS.map((ben) => {
              const BenIcon = ben.icon;
              return (
                <article
                  key={ben.title}
                  data-fl-card
                  data-ta-tilt
                  className="ta-fl-benefit-card"
                >
                  <div data-ta-glare className="ta-glare-layer" />
                  <span className="ta-erp-card-bar" aria-hidden="true" />
                  <div className="ta-fl-feat-ico">
                    <BenIcon className="w-5 h-5 text-[#F26A1B]" />
                  </div>
                  <h3>{ben.title}</h3>
                  <p>{ben.text}</p>
                </article>
              );
            })}
          </div>
        </div>
      </div>

      {/* 5. Challenges & Use Cases (#FFF9F4 2-Column Split) */}
      <div className="ta-fl-band ta-fl-band-cream">
        <div className="ta-fl-inner ta-fl-dual-grid">
          <article data-fl-card className="ta-erp-card">
            <span className="ta-erp-card-bar" aria-hidden="true" />
            <span className="ta-erp-card-corner" aria-hidden="true" />
            <h2 className="ta-erp-card-title">Challenges of Flutter Application</h2>
            <ul className="ta-erp-card-list" style={{ marginTop: 14 }}>
              {CHALLENGES.map((ch) => (
                <li key={ch.label} className="ta-erp-card-li">
                  <span className="ta-erp-check" aria-hidden="true">
                    <Check className="w-3 h-3 text-white stroke-[3]" />
                  </span>
                  <div className="ta-erp-li-text">
                    <strong>{ch.label}:</strong> {ch.text}
                  </div>
                </li>
              ))}
            </ul>
          </article>

          <article data-fl-card className="ta-erp-card">
            <span className="ta-erp-card-bar" aria-hidden="true" />
            <span className="ta-erp-card-corner" aria-hidden="true" />
            <h2 className="ta-erp-card-title">Use Cases for Flutter Application</h2>
            <ul className="ta-erp-card-list" style={{ marginTop: 14 }}>
              {USE_CASES.map((uc) => {
                const UcIcon = uc.icon;
                return (
                  <li key={uc.label} className="ta-erp-card-li">
                    <span className="ta-erp-check" aria-hidden="true">
                      <UcIcon className="w-3 h-3 text-white" />
                    </span>
                    <div className="ta-erp-li-text">
                      <strong>{uc.label}:</strong> {uc.text}
                    </div>
                  </li>
                );
              })}
            </ul>
          </article>
        </div>
      </div>
    </section>
  );
};
