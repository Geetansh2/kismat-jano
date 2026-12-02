"""
Builds docs/KismatJano-Project-Plan.pdf, the plan we follow.
To change the plan: edit this file, then run (from the repo root):
    python3 docs/source/make_plan_pdf.py
Needs:  pip install reportlab
"""
from pathlib import Path
from reportlab.lib.pagesizes import A4
from reportlab.lib import colors
from reportlab.lib.units import mm
from reportlab.lib.styles import ParagraphStyle
from reportlab.lib.enums import TA_CENTER
from reportlab.platypus import (SimpleDocTemplate, Paragraph, Spacer, Table,
                                TableStyle, PageBreak, KeepTogether, Preformatted)
from reportlab.graphics.shapes import Drawing, Rect, String, Line, Polygon

# ---------- Design tokens (from the design PDF, page 22) ----------
SINDOOR = colors.HexColor("#8C2F1C")
MARIGOLD = colors.HexColor("#F4A63A")
TINT = colors.HexColor("#F8D7A4")
HALDI = colors.HexColor("#FCE7C8")
INK = colors.HexColor("#281A14")
MUTED = colors.HexColor("#6E5A4E")
LINE = colors.HexColor("#EADCC8")
SUCCESS = colors.HexColor("#2F7A4D")
DANGER = colors.HexColor("#B3261E")

VERSION = "v1.2 - 2 Dec 2026"
OUT = Path(__file__).resolve().parents[1] / "KismatJano-Project-Plan.pdf"

# ---------- Styles ----------
base = dict(fontName="Helvetica", textColor=INK, leading=15, fontSize=10.5)
S = {
    "title": ParagraphStyle("title", **{**base, "fontName": "Helvetica-Bold", "fontSize": 30,
                                        "leading": 36, "textColor": SINDOOR}),
    "sub": ParagraphStyle("sub", **{**base, "fontSize": 14, "leading": 20, "textColor": MUTED}),
    "h1": ParagraphStyle("h1", **{**base, "fontName": "Helvetica-Bold", "fontSize": 18,
                                     "leading": 24, "textColor": SINDOOR, "spaceBefore": 4,
                                     "spaceAfter": 8}),
    "h2": ParagraphStyle("h2", **{**base, "fontName": "Helvetica-Bold", "fontSize": 13,
                                     "leading": 18, "spaceBefore": 10, "spaceAfter": 4}),
    "body": ParagraphStyle("body", **{**base, "spaceAfter": 6}),
    "small": ParagraphStyle("small", **{**base, "fontSize": 9, "leading": 12, "textColor": MUTED}),
    "cell": ParagraphStyle("cell", **{**base, "fontSize": 9.5, "leading": 12.5}),
    "cellb": ParagraphStyle("cellb", **{**base, "fontSize": 9.5, "leading": 12.5,
                                         "fontName": "Helvetica-Bold", "textColor": colors.white}),
    "bullet": ParagraphStyle("bullet", **{**base, "leftIndent": 14, "bulletIndent": 2,
                                           "spaceAfter": 3}),
    "box": ParagraphStyle("box", **{**base, "fontSize": 10, "leading": 14}),
    "code": ParagraphStyle("code", fontName="Courier", fontSize=8.8, leading=11.5,
                           textColor=INK),
}


def P(text, style="body"):
    return Paragraph(text, S[style])


def bullets(items, style="bullet"):
    return [Paragraph(t, S[style], bulletText="•") for t in items]


def checklist(items):
    return [Paragraph(t, S["bullet"], bulletText="[  ]") for t in items]


def table(rows, widths, header=True, zebra=True):
    data = []
    for i, r in enumerate(rows):
        st = "cellb" if (header and i == 0) else "cell"
        data.append([Paragraph(str(c), S[st]) for c in r])
    t = Table(data, colWidths=widths, repeatRows=1 if header else 0)
    cmds = [
        ("GRID", (0, 0), (-1, -1), 0.6, LINE),
        ("VALIGN", (0, 0), (-1, -1), "TOP"),
        ("TOPPADDING", (0, 0), (-1, -1), 5),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 5),
        ("LEFTPADDING", (0, 0), (-1, -1), 6),
        ("BACKGROUND", (0, 0), (-1, -1), colors.white),
    ]
    if header:
        cmds.append(("BACKGROUND", (0, 0), (-1, 0), SINDOOR))
    if zebra:
        for i in range(1 if header else 0, len(rows)):
            if i % 2 == 0:
                cmds.append(("BACKGROUND", (0, i), (-1, i), HALDI))
    t.setStyle(TableStyle(cmds))
    return t


def callout(text, bg=TINT, border=MARIGOLD):
    t = Table([[Paragraph(text, S["box"])]], colWidths=[170 * mm])
    t.setStyle(TableStyle([
        ("BACKGROUND", (0, 0), (-1, -1), bg),
        ("BOX", (0, 0), (-1, -1), 1, border),
        ("LEFTPADDING", (0, 0), (-1, -1), 10), ("RIGHTPADDING", (0, 0), (-1, -1), 10),
        ("TOPPADDING", (0, 0), (-1, -1), 8), ("BOTTOMPADDING", (0, 0), (-1, -1), 8),
    ]))
    return t


def code(text):
    t = Table([[Preformatted(text, S["code"])]], colWidths=[170 * mm])
    t.setStyle(TableStyle([
        ("BACKGROUND", (0, 0), (-1, -1), colors.HexColor("#FFF8EE")),
        ("BOX", (0, 0), (-1, -1), 0.6, LINE),
        ("LEFTPADDING", (0, 0), (-1, -1), 8), ("TOPPADDING", (0, 0), (-1, -1), 6),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 6),
    ]))
    return t


# ---------- Architecture diagram ----------
def arch_diagram():
    W, H = 170 * mm, 112 * mm
    d = Drawing(W, H)

    def box(x, y, w, h, label, sub, fill, fg=INK, dashed=False):
        r = Rect(x, y, w, h, rx=8, ry=8, fillColor=fill, strokeColor=SINDOOR, strokeWidth=1)
        if dashed:
            r.strokeDashArray = [3, 3]
            r.strokeColor = MUTED
        d.add(r)
        d.add(String(x + w / 2, y + h / 2 + 3, label, fontName="Helvetica-Bold",
                     fontSize=9.5, fillColor=fg, textAnchor="middle"))
        if sub:
            d.add(String(x + w / 2, y + h / 2 - 9, sub, fontName="Helvetica",
                         fontSize=7.5, fillColor=fg if fg != INK else MUTED,
                         textAnchor="middle"))

    def arrow(x1, y1, x2, y2):
        d.add(Line(x1, y1, x2, y2, strokeColor=SINDOOR, strokeWidth=1.2))
        import math
        a = math.atan2(y2 - y1, x2 - x1)
        s = 5
        d.add(Polygon([x2, y2,
                       x2 - s * math.cos(a - 0.45), y2 - s * math.sin(a - 0.45),
                       x2 - s * math.cos(a + 0.45), y2 - s * math.sin(a + 0.45)],
                      fillColor=SINDOOR, strokeColor=SINDOOR))

    # Phone app
    box(0, 150, 105, 50, "Mobile app", "React Native + Expo", SINDOOR, colors.white)
    d.add(String(52, 140, "(one code -> Android + iOS)", fontName="Helvetica", fontSize=7,
                 fillColor=MUTED, textAnchor="middle"))
    # Gateway
    box(150, 150, 105, 50, "API Gateway", "checks login token", MARIGOLD)
    arrow(105, 175, 150, 175)
    d.add(String(127, 180, "HTTPS", fontName="Helvetica", fontSize=7, fillColor=MUTED,
                 textAnchor="middle"))

    # Services
    sx = 300
    svc = [("auth-service", "Phase 1: OTP + tokens", 255),
           ("user-service", "Phase 2: birth details", 180),
           ("horoscope-service", "Phase 3: daily/month/year", 105)]
    for name, sub, y in svc:
        box(sx, y, 120, 44, name, sub, colors.white)
        arrow(255, 175, sx, y + 22)

    # Data stores
    box(sx + 140 - 2, 255, 46, 44, "Redis", "OTP", HALDI)
    arrow(sx + 120, 277, sx + 138, 277)
    box(sx + 140 - 2, 105, 46, 119, "Postgres", "data", HALDI)
    arrow(sx + 120, 202, sx + 138, 202)
    arrow(sx + 120, 127, sx + 138, 127)

    # Later services
    later = ["kundli-service", "tara-chat (AI)", "matching", "payments"]
    d.add(String(0, 72, "Later phases:", fontName="Helvetica-Bold", fontSize=8.5,
                 fillColor=MUTED))
    for i, n in enumerate(later):
        box(i * 120, 20, 108, 40, n, "", colors.white, MUTED, dashed=True)

    # SMS provider
    box(0, 255, 105, 44, "SMS provider", "MSG91 / Twilio", colors.white, MUTED, dashed=True)
    arrow(sx, 285, 105, 285)
    d.add(String(200, 290, "sends OTP SMS (fake in dev)", fontName="Helvetica",
                 fontSize=7, fillColor=MUTED, textAnchor="middle"))
    return d


# ---------- Page decoration ----------
def on_page(c, doc):
    c.saveState()
    c.setFillColor(HALDI)
    c.rect(0, 0, A4[0], A4[1], fill=1, stroke=0)
    if doc.page > 1:
        c.setFillColor(SINDOOR)
        c.rect(0, A4[1] - 6, A4[0], 6, fill=1, stroke=0)
        c.setFont("Helvetica", 8)
        c.setFillColor(MUTED)
        c.drawString(20 * mm, 12 * mm, f"KismatJano Project Plan  ·  {VERSION}")
        c.drawRightString(A4[0] - 20 * mm, 12 * mm, f"Page {doc.page}")
    c.restoreState()


# ---------- Content ----------
story = []

# Cover
story += [Spacer(1, 55 * mm),
          P("KismatJano", "title"),
          Spacer(1, 4),
          P("Project Plan &amp; Build Guide", "sub"),
          Spacer(1, 10),
          P("Android + iOS app with a microservices backend. Built in phases, "
            "for production and for learning.", "body"),
          Spacer(1, 14),
          callout("<b>This is our rulebook.</b> We follow this file from now on. If we change "
                  "a decision, we update this PDF first (bump the version) and then write code."),
          Spacer(1, 30 * mm),
          P(f"Version: {VERSION}", "small"),
          P("Design source: KismatBadloFinalDesign.pdf (old name) (22 screens)", "small"),
          PageBreak()]

# Contents
story += [P("Contents", "h1")]
toc = ["1. What we are building", "2. Ground rules", "3. Who does what (adult needed)",
       "4. Tools on the Mac", "5. Tech stack", "6. Architecture (microservices)",
       "7. Code folder layout", "8. Phase 1 - Login &amp; registration",
       "9. Phase 2 - Save user details", "10. Phase 3 - Horoscope",
       "11. Later phases", "12. Security checklist", "13. Design system",
       "14. Words to know", "15. Progress tracker", "16. Decision log"]
story += bullets(toc)
story.append(PageBreak())

# 1
story += [P("1. What we are building", "h1"),
          P("<b>KismatJano</b> - “Your kundli, explained simply.” Daily guidance and "
            "honest answers from an AI astrologer (Tara) that reads the user's birth chart. "
            "Available in English and Hindi."),
          P("Screens in the design (22 pages):", "h2"),
          table([["Area", "Screens", "Phase"],
                 ["Onboarding", "Language picker, Mobile number, Verify OTP", "1"],
                 ["Profile setup", "Tell us about your birth (name, gender, DOB, time, place), "
                                   "Creating your kundli, Profile", "2"],
                 ["Home + Horoscope", "Home (today card, explore grid), Horoscope "
                                      "Daily / Monthly / Yearly", "3"],
                 ["Kundli", "My Kundli chart, Planets, 12 Houses, House detail", "Later"],
                 ["Predictions", "Dasha timeline, period predictions", "Later"],
                 ["Tara (AI)", "Past chats, Chat with Tara", "Later"],
                 ["Kundli Milan", "Enter two people, Guna matching result", "Later"],
                 ["Plans", "Subscription / restore purchase", "Later"]],
                [38 * mm, 112 * mm, 20 * mm]),
          PageBreak()]

# 2
story += [P("2. Ground rules", "h1")]
story += bullets([
    "<b>One phase at a time.</b> We finish and test a phase before starting the next one.",
    "<b>Understand before moving on.</b> Every step gets a simple explanation of <i>why</i>.",
    "<b>Save often with Git.</b> Small commits with clear messages, e.g. "
    "“auth: add send-OTP endpoint”.",
    "<b>No secrets in Git.</b> Passwords and API keys live in <font face='Courier'>.env</font> "
    "files that Git ignores.",
    "<b>Free / fake first, paid later.</b> In development the OTP is always "
    "<font face='Courier'>123456</font> and no SMS is sent. Real SMS only before launch.",
    "<b>Follow the design.</b> Colours, fonts and spacing come from section 13.",
    "<b>Test on a real phone</b> as well as the simulator/emulator.",
    "<b>This PDF is the source of truth.</b> Change the plan here first.",
])
story.append(PageBreak())

# 3
story += [P("3. Who does what (adult needed)", "h1"),
          P("The developer is 12, so a parent/guardian owns all accounts and payments. "
            "<b>Status: parent has been informed (30 Nov 2026).</b>"),
          table([["Item", "Why", "Cost (approx.)", "Owner", "Needed by"],
                 ["Apple Developer Program", "Publish on App Store (18+ only)",
                  "Rs 8,700 / year", "Parent", "iOS launch"],
                 ["Google Play Console", "Publish on Play Store (18+ only)",
                  "US$25 one time", "Parent", "Android launch"],
                 ["SMS provider + DLT", "Send real OTP SMS in India", "Per SMS + DLT fee",
                  "Parent", "End of Phase 1 (real test)"],
                 ["Cloud hosting", "Run backend on the internet", "Free tier first",
                  "Parent", "Before beta"],
                 ["AI provider (Tara)", "AI chat answers", "Pay per use", "Parent",
                  "Later phase"],
                 ["Payments (plans)", "Subscriptions in the app", "Store fee %",
                  "Parent", "Later phase"],
                 ["Terms &amp; Privacy Policy", "Required by stores; app stores birth data",
                  "-", "Parent", "Before launch"]],
                [36 * mm, 46 * mm, 30 * mm, 18 * mm, 40 * mm]),
          PageBreak()]

# 4
story += [P("4. Tools on the Mac", "h1"),
          P("Checked on 30 Nov 2026 - MacBook (Apple M2), macOS 15.6.1, ~46 GB free."),
          table([["Tool", "What it's for", "Status"],
                 ["Xcode 16.2", "iPhone simulator, iOS builds", "Installed - update to latest before publishing"],
                 ["Android Studio", "Android emulator, Android builds", "Installed"],
                 ["VS Code", "Writing code", "Installed"],
                 ["Node.js 24 + npm", "Runs backend and app tooling", "Installed"],
                 ["Git 2.39", "Saves versions of code", "Installed"],
                 ["Docker 27", "Runs each microservice in a container", "Installed"],
                 ["PostgreSQL 16", "Database", "Installed"],
                 ["Homebrew", "Installs other tools", "Installed"],
                 ["Java 17 (Corretto)", "Android builds need JDK 17", "Installed"],
                 ["Watchman", "Watches files so the app reloads fast", "Installed (1 Dec 2026)"],
                 ["CocoaPods", "iOS library manager", "Installed (1 Dec 2026)"],
                 ["Expo Go (on phone)", "Run the app on a real phone", "Installed (1 Dec 2026)"],
                 ["DBeaver", "Look inside the database", "Installed"]],
                [40 * mm, 65 * mm, 65 * mm]),
          Spacer(1, 6),
          callout("<b>Tip:</b> if CocoaPods warns about UTF-8, run "
                  "<font face='Courier'>echo 'export LANG=en_US.UTF-8' &gt;&gt; ~/.zshrc</font>"),
          Spacer(1, 6),
          callout("<b>Disk space:</b> simulators and emulators take 20-30 GB. Keep at least "
                  "25 GB free."),
          PageBreak()]

# 5
story += [P("5. Tech stack", "h1"),
          table([["Layer", "Choice", "Why this one"],
                 ["Mobile app", "React Native + Expo (TypeScript)",
                  "One codebase for Android and iOS; easiest to learn; huge community"],
                 ["Navigation", "Expo Router", "Screens are files - simple to understand"],
                 ["App data/state", "TanStack Query + Zustand", "Fetching from the API and keeping login state"],
                 ["Languages", "i18next (English + Hindi)", "Design has a language picker"],
                 ["Fonts", "Baloo 2 (headings), Mukta (body)", "From the design; both support Hindi"],
                 ["Backend", "Node.js + NestJS (TypeScript)",
                  "Same language as the app; clear structure for each service"],
                 ["Database", "PostgreSQL + Prisma", "Reliable; Prisma makes tables easy"],
                 ["Fast storage", "Redis", "Keeps OTP codes that expire in minutes"],
                 ["Login tokens", "JWT (access + refresh)", "Standard way to stay logged in"],
                 ["Containers", "Docker + Docker Compose", "Start all services with one command"],
                 ["Code storage", "Git + GitHub (private repo)", "Backup and history"],
                 ["App builds", "EAS Build (Expo)", "Builds store-ready Android/iOS files"]],
                [32 * mm, 55 * mm, 83 * mm]),
          PageBreak()]

# 6
story += [P("6. Architecture (microservices)", "h1"),
          P("Instead of one big server, we build <b>small services</b> that each do one job. "
            "The app talks only to the <b>API Gateway</b>, which forwards each request to the "
            "right service."),
          Spacer(1, 6), arch_diagram(), Spacer(1, 8),
          table([["Service", "Job", "Owns data", "Phase"],
                 ["api-gateway", "Single entry point; checks JWT; routes requests", "-", "1"],
                 ["auth-service", "Send/verify OTP; issue and refresh tokens; logout",
                  "users_auth, refresh_tokens (+ OTPs in Redis)", "1"],
                 ["user-service", "Profile, language, birth details, place search",
                  "profiles, birth_details", "2"],
                 ["horoscope-service", "Daily / monthly / yearly horoscope by sign",
                  "horoscopes (cached)", "3"]],
                [32 * mm, 70 * mm, 50 * mm, 18 * mm]),
          Spacer(1, 6),
          callout("<b>Rule:</b> a service never reads another service's tables. "
                  "If it needs data, it asks that service through its API."),
          PageBreak()]

# 7
story += [P("7. Code folder layout", "h1"),
          P("Everything lives in one Git repo (a <b>monorepo</b>): <font face='Courier'>kismat-jano</font>."),
          code("""kismat-jano/
  apps/
    mobile/                 React Native + Expo app
  services/
    api-gateway/            NestJS
    auth-service/           NestJS  (Phase 1)
    user-service/           NestJS  (Phase 2)
    horoscope-service/      NestJS  (Phase 3)
  packages/
    shared/                 Shared TypeScript types (request/response shapes)
    design-tokens/          Colours, fonts, spacing from the design
  infra/
    docker-compose.yml      Starts Postgres, Redis and all services
  docs/
    KismatJano-Project-Plan.pdf   <- this file
    source/make_plan_pdf.py        <- edit this to update the plan
  .env.example              List of settings (no real secrets)
  README.md"""),
          Spacer(1, 8),
          P("Start everything locally (once it exists):", "h2"),
          code("docker compose -f infra/docker-compose.yml up\ncd apps/mobile && npx expo start"),
          PageBreak()]

# 8 Phase 1
story += [P("8. Phase 1 - Login &amp; registration", "h1"),
          P("<b>Goal:</b> a user can choose a language, enter their mobile number, get an OTP, "
            "verify it and stay logged in."),
          P("Screens (design pages 1-3)", "h2")]
story += bullets(["<b>Welcome / Language</b> - English or Hindi, “Get started”, terms link.",
                  "<b>Enter mobile number</b> - +91 prefix, 10 digits, “Get OTP”.",
                  "<b>Verify number</b> - 6-digit code, auto-fill, resend timer (0:30), "
                  "“Change” number."])
story += [P("API (through the gateway)", "h2"),
          table([["Method + path", "Sends", "Gets back"],
                 ["POST /auth/otp/send", "{ phone }", "{ resendAfterSeconds }"],
                 ["POST /auth/otp/verify", "{ phone, code }",
                  "{ accessToken, refreshToken, isNewUser }"],
                 ["POST /auth/refresh", "{ refreshToken }", "{ accessToken, refreshToken }"],
                 ["POST /auth/logout", "{ refreshToken }", "{ ok }"]],
                [48 * mm, 50 * mm, 72 * mm]),
          P("Steps", "h2")]
story += [P("Order changed on 1 Dec 2026: the app (1.8, 1.9) now comes right after 1.5, so we "
            "see login working on a real phone sooner. Until 1.7 is done the app talks to "
            "auth-service directly.", "small")]
story += [Paragraph(t, S["bullet"], bulletText=b) for b, t in [
    ("[x]", "1.1 Install missing tools (Watchman, CocoaPods, Expo Go)."),
    ("[x]", "1.2 Create the monorepo folders, README, .gitignore, .env.example."),
    ("[x]", "1.3 Docker Compose with Postgres + Redis running (ports 5433 / 6380)."),
    ("[x]", "1.4 auth-service: NestJS 12 + Prisma 7 + users table; send OTP (fake 123456 in "
            "dev), hashed OTP in Redis for 5 min, rate limits, validation."),
    ("[x]", "1.5 auth-service: verify OTP, create user if new, return JWT tokens."),
    ("[x]", "1.8 Mobile: Expo app with design tokens, Baloo 2 + Mukta fonts, English/Hindi."),
    ("[x]", "1.9 Mobile: Language, Mobile, OTP screens wired to auth-service; tokens in SecureStore. "
            "(Real-phone test waits for an Expo account; tested in browser + iOS Simulator.)"),
    ("[x]", "1.6 auth-service: refresh token rotation, theft detection, server logout."),
    ("[  ]", "1.7 api-gateway: route /auth/* and check JWT; the app switches to the gateway."),
    ("[  ]", "1.10 Tests for auth-service (happy path, wrong code, expired code, too many tries)."),
    ("[  ]", "1.11 Real SMS test with a provider (needs parent's account + DLT)."),
]]
story += [P("Done when", "h2"),
          callout("A new user opens the app on a real phone, enters a number, types 123456 "
                  "(dev), lands on a “logged in” screen, closes and reopens the app "
                  "and is still logged in. Logout works.", HALDI, SUCCESS),
          PageBreak()]

# 9 Phase 2
story += [P("9. Phase 2 - Save user details", "h1"),
          P("<b>Goal:</b> a new user saves their birth details; anyone can view and edit them "
            "in Profile."),
          P("Screens (design pages 5, 21)", "h2")]
story += bullets(["<b>Tell us about your birth</b> (Step 2 of 2) - full name, gender "
                  "(Female/Male/Other), date of birth, time of birth, “I don't know my "
                  "exact birth time”, place of birth, “Create my kundli”.",
                  "<b>Profile</b> - show and edit details, language, logout, delete account."])
story += [P("API", "h2"),
          table([["Method + path", "What it does"],
                 ["GET /users/me", "Get my profile and birth details"],
                 ["PUT /users/me/birth-details", "Save name, gender, date, time (or unknown), place"],
                 ["PATCH /users/me", "Change language or name"],
                 ["GET /places?q=jai", "Search cities -> name, state, latitude, longitude, timezone"],
                 ["DELETE /users/me", "Delete account and all data"]],
                [60 * mm, 110 * mm]),
          P("Why place needs latitude, longitude and timezone", "h2"),
          P("Astrology maths needs exactly <i>where</i> and <i>when</i> someone was born. So we "
            "store the city's coordinates and its timezone (e.g. Asia/Kolkata), not just the name. "
            "We'll use a free city list (GeoNames) loaded into our database."),
          P("Steps", "h2")]
story += checklist([
    "2.1 user-service with Postgres tables: profiles, birth_details.",
    "2.2 Load Indian (then world) city list for place search.",
    "2.3 Endpoints above + validation (no future dates, valid time, etc.).",
    "2.4 Gateway routes /users/* and /places/* (login required).",
    "2.5 Mobile: birth details form with date/time pickers and place search.",
    "2.6 After login: new user -> birth form; existing user -> home.",
    "2.7 Mobile: Profile screen (edit, language switch, logout, delete account).",
    "2.8 Tests for user-service.",
])
story += [P("Done when", "h2"),
          callout("A new user fills the form, closes the app, reopens it, sees their saved "
                  "details in Profile, edits them, and the change is kept. Delete account "
                  "removes everything.", HALDI, SUCCESS),
          PageBreak()]

# 10 Phase 3
story += [P("10. Phase 3 - Horoscope", "h1"),
          P("<b>Goal:</b> the Home screen shows today's horoscope card, and the Horoscope tab "
            "shows Daily, Monthly and Yearly for any of the 12 signs."),
          P("Screens (design pages 4, 8, 9, 10)", "h2")]
story += bullets(["<b>Home</b> - date, “Namaste, name”, Moon sign badge, today's message, "
                  "Love / Career / Health bars, lucky colour and number, Explore grid.",
                  "<b>Horoscope Daily</b> - sign picker, yesterday/today/tomorrow, energy, "
                  "Career / Love / Money / Health ratings.",
                  "<b>Monthly</b> - theme of month, important dates, area ratings.",
                  "<b>Yearly</b> - theme of year, best months, quarter by quarter."])
story += [P("API", "h2"),
          table([["Method + path", "What it does"],
                 ["GET /horoscope/daily?sign=leo&amp;date=2026-11-27", "Daily reading for a sign"],
                 ["GET /horoscope/monthly?sign=leo&amp;month=2026-12", "Monthly reading"],
                 ["GET /horoscope/yearly?sign=leo&amp;year=2027", "Yearly reading"],
                 ["GET /users/me/moon-sign", "User's Moon sign (from birth details)"]],
                [85 * mm, 85 * mm]),
          P("Big decisions for this phase (decide before starting)", "h2")]
story += bullets([
    "<b>Moon sign calculation:</b> needs an ephemeris (planet positions). Swiss Ephemeris is "
    "the standard, but its free licence (AGPL) has rules for commercial apps - we either buy "
    "the commercial licence or pick another library.",
    "<b>Where readings come from:</b> generate once per sign per day (12 per day) from real "
    "planet movements, then cache them. Options: written templates, AI-generated, or a paid "
    "horoscope API.",
    "<b>Hindi:</b> every reading needs English and Hindi versions.",
])
story += [P("Steps", "h2")]
story += checklist([
    "3.1 Decide ephemeris library + reading source (write in Decision log).",
    "3.2 horoscope-service with cache table; daily/monthly/yearly endpoints.",
    "3.3 Moon sign from birth details.",
    "3.4 Scheduled job: prepare tomorrow's 12 daily readings every night.",
    "3.5 Mobile: Home screen with today card.",
    "3.6 Mobile: Horoscope tab with Daily / Monthly / Yearly + sign picker.",
    "3.7 Bottom tab bar (Home, Kundli, Horoscope, Match, Profile) - unbuilt tabs show "
    "“Coming soon”.",
    "3.8 Tests for horoscope-service.",
])
story += [P("Done when", "h2"),
          callout("A logged-in user sees today's reading for their Moon sign on Home, and can "
                  "browse any sign's daily, monthly and yearly reading in English and Hindi.",
                  HALDI, SUCCESS),
          PageBreak()]

# 11
story += [P("11. Later phases", "h1"),
          table([["Phase", "Feature", "Design pages"],
                 ["4", "My Kundli - North Indian chart, planets, 12 houses", "6, 7, 11, 12, 13"],
                 ["5", "Predictions - Mahadasha / Antardasha timeline", "16, 17"],
                 ["6", "Tara - AI astrologer chat", "14, 15"],
                 ["7", "Kundli Milan - match two charts (Guna milan)", "18, 19"],
                 ["8", "Plans &amp; payments", "20"],
                 ["9", "Launch - store listings, privacy policy, beta testing", "-"]],
                [18 * mm, 110 * mm, 42 * mm]),
          Spacer(1, 6),
          P("The order of later phases can change - we'll update this table when it does.",
            "small"),
          PageBreak()]

# 12
story += [P("12. Security checklist", "h1"),
          P("Birth details and chats are private. The design promises “private and "
            "encrypted” and “delete your account anytime” - we must keep that promise.")]
story += checklist([
    "OTP expires in 5 minutes; max 5 wrong tries, then block for 15 minutes.",
    "Max 3 OTP requests per number per 10 minutes (stops SMS bills exploding).",
    "OTPs stored hashed, never in plain text; never logged.",
    "Access token lives 15 minutes; refresh token 30 days and can be revoked.",
    "Tokens on the phone stored in SecureStore (not plain storage).",
    "HTTPS only in production.",
    "Secrets only in .env / cloud secret manager - never in Git.",
    "Phone numbers never shown to other users.",
    "Delete account really deletes all user data.",
    "Database backups once the app is live.",
])
story.append(PageBreak())

# 13 Design system
story += [P("13. Design system", "h1"),
          P("From design page 22. These values go into <font face='Courier'>packages/design-tokens</font>.")]
swatches = [("Sindoor - Primary", "#8C2F1C", "buttons, active"),
            ("Marigold - Accent", "#F4A63A", "highlights"),
            ("Marigold tint", "#F8D7A4", "info, chips"),
            ("Haldi - Background", "#FCE7C8", "screens"),
            ("Ink - Text", "#281A14", "headings, body"),
            ("Muted text", "#6E5A4E", "captions"),
            ("Line", "#EADCC8", "borders, dividers"),
            ("Success", "#2F7A4D", "good states"),
            ("Danger", "#B3261E", "errors, destructive")]
rows = [["", "Name", "Hex", "Used for"]]
for n, h, u in swatches:
    rows.append(["", n, h, u])
t = table(rows, [16 * mm, 55 * mm, 30 * mm, 69 * mm], zebra=False)
t.setStyle(TableStyle([("BACKGROUND", (0, i + 1), (0, i + 1), colors.HexColor(h))
                       for i, (_, h, _) in enumerate(swatches)]))
story += [t, Spacer(1, 8),
          table([["Text style", "Font", "Size / weight"],
                 ["Display", "Baloo 2", "32 / 700"],
                 ["Screen title", "Baloo 2", "26 / 700"],
                 ["Section heading", "Baloo 2", "19 / 600"],
                 ["Button / label", "Mukta", "17 / 600"],
                 ["Body (1.5 line height)", "Mukta", "16 / 400"],
                 ["Caption / helper", "Mukta", "13 / 400"]],
                [60 * mm, 50 * mm, 60 * mm]),
          Spacer(1, 8)]
story += bullets(["<b>Spacing scale:</b> 4, 8, 12, 16, 20, 24. Screen padding 20-24.",
                  "<b>Corner radius:</b> input 14, card 20, hero 24.",
                  "<b>Touch target:</b> at least 44 x 44.",
                  "<b>Cards:</b> white surface, 1px Line border, no shadow.",
                  "<b>Icons:</b> 2px stroke, rounded caps, 22-24px.",
                  "<b>Contrast:</b> text meets WCAG AA on every surface."])
story.append(PageBreak())

# 14
story += [P("14. Words to know", "h1"),
          table([["Word", "Simple meaning"],
                 ["App / client", "The program on the phone that people tap on."],
                 ["Backend / server", "Computers on the internet that store data and do the work."],
                 ["API", "The menu of requests the app can send to the backend."],
                 ["Microservice", "A small backend program that does one job (e.g. login)."],
                 ["API Gateway", "The front door: every request comes here first."],
                 ["Database", "Organised storage for data - like very smart spreadsheets."],
                 ["Redis", "Super-fast temporary storage, good for things that expire."],
                 ["OTP", "One-Time Password - the 6-digit SMS code."],
                 ["JWT / token", "A signed “pass” that proves you are logged in."],
                 ["Docker / container", "A sealed box with a program and everything it needs."],
                 ["Git / commit", "Saving a snapshot of your code you can go back to."],
                 ["Environment (.env)", "Settings and secrets kept outside the code."],
                 ["Ephemeris", "Tables/maths giving where planets are at any moment."],
                 ["Lagna / Moon sign", "Rising sign / sign the Moon was in at birth."],
                 ["DLT", "India's required registration for businesses sending SMS."]],
                [42 * mm, 128 * mm]),
          PageBreak()]

# 15
story += [P("15. Progress tracker", "h1"),
          P("Update the status here every time a phase moves forward."),
          table([["Phase", "What", "Status", "Started", "Finished"],
                 ["0", "Planning, design review, tools check", "Done", "30 Nov 2026", "30 Nov 2026"],
                 ["1", "Login &amp; registration (1.1-1.6, 1.8, 1.9 done; 1.7 next)", "In progress", "1 Dec 2026", ""],
                 ["2", "Save user details", "Not started", "", ""],
                 ["3", "Horoscope", "Not started", "", ""],
                 ["4+", "Later phases (section 11)", "Not started", "", ""]],
                [16 * mm, 66 * mm, 28 * mm, 30 * mm, 30 * mm]),
          Spacer(1, 16),
          P("16. Decision log", "h1"),
          P("Every important choice, with the date and why."),
          table([["Date", "Decision", "Why"],
                 ["30 Nov 2026", "React Native + Expo for both phones", "One codebase; beginner friendly"],
                 ["30 Nov 2026", "Microservices with NestJS + API Gateway", "Requested; clear separation"],
                 ["30 Nov 2026", "PostgreSQL + Redis, Docker Compose", "Reliable; easy local setup"],
                 ["30 Nov 2026", "Build order: login -> user details -> horoscope", "Requested phases"],
                 ["30 Nov 2026", "Fake OTP 123456 in dev, real SMS later", "Free to develop; DLT needs adult"],
                 ["30 Nov 2026", "Parent owns all paid / store accounts", "Stores require 18+"],
                 ["1 Dec 2026", "Docker ports 5433 (Postgres), 6380 (Redis)", "Mac already runs its own Redis on 6379"],
                 ["1 Dec 2026", "One database per service: auth_db, user_db, horoscope_db", "Services never share tables"],
                 ["1 Dec 2026", "NestJS 12 (ES modules: imports end in .js)", "Latest version from the Nest CLI"],
                 ["1 Dec 2026", "Removed @nestjs/observe from the template", "Paid cloud monitoring; not needed"],
                 ["1 Dec 2026", "Prisma 7 (not TypeORM, not Prisma 8 yet)", "Easier to learn, typed queries; 8 is still in testing"],
                 ["1 Dec 2026", "App right after 1.5; gateway later", "See login on a real phone sooner"],
                 ["2 Dec 2026", "Work on branches, merge with GitHub pull requests", "Safe history; review before main"],
                 ["2 Dec 2026", "Refresh tokens rotate; reusing an old one logs out everywhere", "Detects stolen tokens"],
                 ["2 Dec 2026", "Renamed KismatBadlo to KismatJano everywhere (app, DB user, folder, repo)", "New product name"],
                 ["(open)", "Ephemeris library + horoscope text source", "Decide before Phase 3"]],
                [26 * mm, 74 * mm, 70 * mm])]

doc = SimpleDocTemplate(str(OUT), pagesize=A4, leftMargin=20 * mm, rightMargin=20 * mm,
                        topMargin=20 * mm, bottomMargin=20 * mm,
                        title="KismatJano Project Plan", author="KismatJano team")
doc.build(story, onFirstPage=on_page, onLaterPages=on_page)
print("Wrote", OUT)
