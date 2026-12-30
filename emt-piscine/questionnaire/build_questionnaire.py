"""Builds the fillable learning questionnaire (needs reportlab)."""
import os
from reportlab.pdfgen import canvas
from reportlab.lib.colors import HexColor, white
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.platypus import Paragraph
from reportlab.lib.styles import ParagraphStyle

HERE = os.path.dirname(os.path.abspath(__file__))
for n in ["Barlow-Regular", "Barlow-SemiBold", "Barlow-BoldItalic",
          "BarlowCondensed-Bold", "BarlowCondensed-SemiBold"]:
    pdfmetrics.registerFont(TTFont(n, f"{HERE}/fonts/{n}.ttf"))
pdfmetrics.registerFontFamily("Barlow-Regular", normal="Barlow-Regular", bold="Barlow-SemiBold",
                              italic="Barlow-BoldItalic", boldItalic="Barlow-BoldItalic")

W, H = 396, 612          # half letter: 1:1 on a phone, scales up cleanly on Letter
M = 28
CW = W - 2 * M
INK, SOFT = HexColor("#16191D"), HexColor("#4C535B")
BAND, RULE = HexColor("#D5D6D0"), HexColor("#767C82")
FIELD, BLUE = HexColor("#EEF3FA"), HexColor("#0B4A8F")

def st(font, size, lead, color=INK):
    return ParagraphStyle(font + str(size), fontName=font, fontSize=size, leading=lead, textColor=color)
TITLE = st("BarlowCondensed-Bold", 23, 24.5)
BODY = st("Barlow-Regular", 11, 14.6)
LABEL = st("Barlow-SemiBold", 10.8, 13.6)
OPT = st("Barlow-Regular", 11, 13.6)

c = canvas.Canvas(f"{HERE}/EMT-Piscine-Questionnaire.pdf", pagesize=(W, H))
c.setTitle("EMT Piscine: 15 questions before we build")
c.setSubject("Fillable learning questionnaire")
form = c.acroForm

def para(text, style, x, y, w):
    p = Paragraph(text, style)
    _, h = p.wrap(w, 1000)
    p.drawOn(c, x, y - h)
    return h

def field(name, tip, x, y, w, h, multi=False):
    form.textfield(name=name, tooltip=tip, x=x, y=y, width=w, height=h, maxlen=None,
                   fontName="Helvetica", fontSize=11, fillColor=FIELD, borderColor=RULE,
                   textColor=INK, borderWidth=0.6, fieldFlags="multiline" if multi else "")

def tick(kind, name, value, tip, x, y, s=15):
    kw = dict(tooltip=tip, x=x, y=y, size=s, fillColor=FIELD, borderColor=RULE,
              textColor=BLUE, borderWidth=0.8)
    if kind == "radio":
        form.radio(name=name, value=value, buttonStyle="circle", shape="circle", fieldFlags="radio", **kw)
    else:
        form.checkbox(name=f"{name}_{value}", buttonStyle="check", shape="square", **kw)

# --- blocks: each returns (height, draw(y_top)) ---------------------------------
def text(t, style=BODY, after=9):
    h = Paragraph(t, style).wrap(CW, 1000)[1]
    return h + after, lambda y: para(t, style, M, y, CW)

def line(name, label, after=9):
    lh = Paragraph(label, LABEL).wrap(CW, 1000)[1]
    def d(y):
        para(label, LABEL, M, y, CW)
        field(name, label, M, y - lh - 4 - 23, CW, 23)
    return lh + 27 + after, d

def pair(a, b, after=9):
    w = (CW - 12) / 2
    def d(y):
        for i, (name, label) in enumerate((a, b)):
            x = M + i * (w + 12)
            para(label, LABEL, x, y, w)
            field(name, label, x, y - 17.6 - 23, w, 23)
    return 40.6 + after, d

def box(name, label, weight=1):
    lh = Paragraph(label, LABEL).wrap(CW, 1000)[1] if label else 0
    def d(y, h):
        if label: para(label, LABEL, M, y, CW)
        top = y - lh - (4 if label else 0)
        field(name, label or name, M, y - h, CW, top - (y - h), True)
    return ("flex", lh + 4, weight, d)

def choose(kind, name, label, opts, after=8, cols=1):
    lh = Paragraph(label, LABEL).wrap(CW, 1000)[1] + 5
    cw = CW / cols
    rows = [opts[i:i + cols] for i in range(0, len(opts), cols)]
    hs = [max(Paragraph(t, OPT).wrap(cw - 26, 1000)[1] for _, t in r) + 6.5 for r in rows]
    def d(y):
        para(label, LABEL, M, y, CW)
        y -= lh
        for r, h in zip(rows, hs):
            for i, (v, t) in enumerate(r):
                tick(kind, name, v, f"{label} {t}", M + i * cw, y - (13.6 if kind == "radio" else 15))
                para(t, OPT, M + i * cw + 22, y - 0.5, cw - 26)
            y -= h
    return lh + sum(hs) + after, d

def grid(heads, rows, name, colx, rh=25, kind="radio"):
    """Rows of label + sub label with one tick per column."""
    def d(y):
        c.setFillColor(BAND); c.rect(M, y - 18, CW, 18, stroke=0, fill=1)
        c.setFillColor(INK); c.setFont("Barlow-SemiBold", 9.5)
        c.drawString(M + 6, y - 12.8, heads[0])
        for hx, hd in zip(colx, heads[1:]): c.drawCentredString(M + hx, y - 12.8, hd)
        y -= 18
        for key, lab, sub in rows:
            c.setFont("Barlow-Regular", 11); c.setFillColor(INK)
            c.drawString(M + 6, y - rh / 2 - 3.8, lab)
            if sub:
                c.setFillColor(SOFT); c.setFont("Barlow-Regular", 9.5)
                c.drawRightString(M + colx[0] - 16, y - rh / 2 - 3.4, sub)
            for i, hx in enumerate(colx):
                tick(kind, f"{name}_{key}", str(i + 1), f"{lab}: {heads[i+1]}", M + hx - 8, y - rh / 2 - 7, 16)
            c.setStrokeColor(BAND); c.setLineWidth(0.7); c.line(M, y - rh, W - M, y - rh)
            y -= rh
    return 18 + rh * len(rows) + 10, d

def table(heads, xs, ws, rows, rh=27, multi=False):
    """Rows of label + text fields."""
    def d(y):
        c.setFillColor(BAND); c.rect(M, y - 18, CW, 18, stroke=0, fill=1)
        c.setFillColor(INK); c.setFont("Barlow-SemiBold", 9.5)
        c.drawString(M + 6, y - 12.8, heads[0])
        for x, h in zip(xs, heads[1:]): c.drawString(M + x, y - 12.8, h)
        y -= 21
        for key, lab in rows:
            lh = Paragraph(lab, OPT).wrap(xs[0] - 12, 100)[1]
            para(lab, OPT, M + 6, y - (rh - lh) / 2 + 1, xs[0] - 12)
            for j, (x, w) in enumerate(zip(xs, ws)):
                field(f"{key}_{j+1}", f"{lab}: {heads[j+1]}", M + x, y - rh + 2, w, rh - 4, multi)
            y -= rh
    return 21 + rh * len(rows) + 8, d

def page(section, right, blocks, bar=INK):
    c.setFillColor(bar); c.rect(0, H - 34, W, 34, stroke=0, fill=1)
    c.setFillColor(white); c.setFont("BarlowCondensed-SemiBold", 13.5)
    c.drawString(M, H - 22, section); c.drawRightString(W - M, H - 22, right)
    y, bottom = H - 50, 24
    fixed = sum(b[1] + 10 if b[0] == "flex" else b[0] for b in blocks)
    weights = sum(b[2] for b in blocks if b[0] == "flex")
    free = y - bottom - fixed
    if weights: free += 10
    print(f"{right:8} free {free:6.1f}" + (f"  per box {free/weights:.0f}" if weights else ""))
    assert all(free * b[2] / weights >= 44 for b in blocks if b[0] == "flex"), right
    for b in blocks:
        if b[0] == "flex":
            h = b[1] + free * b[2] / weights
            b[3](y, h); y -= h + 10
        else:
            b[1](y); y -= b[0]
    c.showPage()

def q(n, section, title, *blocks):
    page(section, f"{n} of 15", [text(title, TITLE, 8), *blocks])

T, K, L, P = "The target", "The clock", "How you learn", "The Piscine"

# --- cover -----------------------------------------------------------------------
c.setFillColor(BLUE); c.rect(0, H - 232, W, 232, stroke=0, fill=1)
big = st("BarlowCondensed-Bold", 47, 45, white)
para("15 questions before you dive in", big, M, H - 46, CW)
para("Your answers decide how the 14-day EMT Piscine gets built. Nothing is built until you send this back.",
     st("Barlow-Regular", 12.5, 17, white), M, H - 172, CW)
y = H - 252
w = (CW - 12) / 2
for i, (n, l) in enumerate((("candidate", "Candidate"), ("date", "Date"))):
    para(l, LABEL, M + i * (w + 12), y, w); field(n, l, M + i * (w + 12), y - 41, w, 23)
y -= 58
y -= para("Your ten skill sheets hold <b>180 points</b> and <b>105 critical criteria</b>. "
          "A critical criterion can fail you even when your score is high, so the program has to train both.", BODY, M, y, CW) + 11
for t in ("<b>Fill it in</b> by typing on your phone or computer, or print it and write by hand.",
          "<b>Be specific.</b> \u201cI freeze after the airway step\u201d helps. \u201cI\u2019m bad at trauma\u201d doesn\u2019t.",
          "<b>Question 3 is closed book.</b> Put the skill sheets away before you turn to it.",
          "<b>When you finish,</b> save the PDF and attach it in our chat. Photos of a printed copy work too."):
    c.setFillColor(BLUE); c.rect(M, y - 11, 5, 9, stroke=0, fill=1)
    y -= para(t, BODY, M + 15, y, CW - 15) + 7
assert y > 20, y
c.showPage()

# --- questions -------------------------------------------------------------------
q(1, T, "What exactly are you walking into?",
  text("These sheets are dated 2016 and 2017, and hands-on testing now differs by state and program. "
       "Check with your instructor before you answer."),
  choose("check", "q1_type", "Which test is it? Tick all that apply.", [
      ("skills", "Hands-on skill stations"), ("written", "Written or computer exam"),
      ("course", "My course final"), ("unsure", "I don\u2019t know yet")]),
  pair(("q1_date", "Test date and time"), ("q1_state", "State and program")),
  line("q1_stations", "Which stations will you be tested on? Are any random?"),
  box("q1_rules", "What score passes, are retakes allowed, and did your instructor confirm these exact sheets?"))

q(2, T, "How ready are you on each sheet, honestly?",
  text("1 = I couldn\u2019t start it. 3 = I\u2019d get through with mistakes. 5 = I\u2019d pass right now with someone watching.", after=7),
  grid(["Skill sheet", "1", "2", "3", "4", "5"], [
      ("trauma", "Trauma assessment", "42 pts"), ("medical", "Medical assessment", "42 pts"),
      ("bvm", "BVM, apneic adult", "16 pts"), ("oxygen", "Oxygen by non-rebreather", "11 pts"),
      ("seated", "Spinal, seated", "12 pts"), ("supine", "Spinal, supine", "14 pts"),
      ("bleeding", "Bleeding and shock", "7 pts"), ("cardiac", "Cardiac arrest / AED", "17 pts"),
      ("longbone", "Long bone", "10 pts"), ("joint", "Joint", "9 pts")],
       "q2", [204, 235, 266, 297, 328], rh=24.5),
  box("q2_dread", "Which one do you hope you don\u2019t get? At which step do you get lost?"))

q(3, T, "Closed book: what can you already do from memory?",
  text("Set a timer for 10 minutes. Pick the sheet you dread most and write every step in order. "
       "Leave a gap where you know something is missing. <b>Don\u2019t look anything up or fix it afterward.</b> "
       "This is your day 0 score, and you\u2019ll repeat it on day 14.", after=8),
  line("q3_sheet", "Sheet you picked"),
  box("q3_steps", "Steps, in order", 5),
  box("q3_critical", "Mistakes that would fail you on this sheet, from memory", 1.5))

q(4, T, "When the sheet and your class disagree, who wins?",
  text("The BVM sheet scores 10 to 12 breaths a minute, one every 5 to 6 seconds. Many current CPR courses teach one "
       "every 6 seconds. You may find more gaps like this, so the program needs a rule."),
  choose("radio", "q4_rule", "When they conflict, drill me on:", [
      ("sheet", "The sheet, word for word. That\u2019s what gets scored."),
      ("current", "What my class and state protocol teach today."),
      ("both", "Both. Make me say which is which, and why it changed.")]),
  box("q4_known", "Where has your instructor already told you to do something differently from these sheets?", 1.2),
  box("q4_who", "Who can settle a disagreement for you, and how fast do they answer?"))

q(5, K, "What time do you really have?",
  text("Write what you\u2019d bet money on, not what you hope for. Take out work, class, family and sleep first.", after=8),
  table(["Day", "Minutes", "Best time of day", ], [100, 178], [68, CW - 178], [
      (f"q5_{d[:3].lower()}", d) for d in
      ("Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday")]),
  line("q5_start", "Day 1 will be"),
  box("q5_conflicts", "Dates in the two weeks you can\u2019t study, or can only do a little"))

q(6, K, "What happens when you miss a day?",
  text("You asked for something hard enough that you\u2019d want to give up. That only works if the price of missing is agreed now."),
  choose("radio", "q6_price", "If I miss a day, the program should:", [
      ("lock", "Lock the next day until I clear everything I owe."),
      ("double", "Add the missed work on top of the next day."),
      ("one", "Give me one free pass in 14 days, then lock."),
      ("rebuild", "Rebuild the plan and cut what matters least.")]),
  line("q6_floor", "On my worst day, the least I will still do is"),
  box("q6_cut", "What will you give up for two weeks to make room? Name the real thing and the hours it frees."))

q(7, K, "It\u2019s day 9. You\u2019ve failed the same gate three times.",
  text("You\u2019re tired and you want to close the tab. What should the site do?"),
  choose("radio", "q7_response", "Pick the one that would keep you in:", [
      ("wall", "Nothing. The gate stays shut until I pass."),
      ("proof", "Show me how far I\u2019ve come since day 0, then send me back in."),
      ("smaller", "Break the gate into smaller pieces and make me pass each one."),
      ("switch", "Send me to another skill, then force me back tomorrow.")]),
  box("q7_quit", "Think of the last hard thing you quit. When did you stop, and what did you tell yourself?"),
  box("q7_stayed", "Now one you finished. What kept you going?"))

q(8, L, "How fast should the blanks take over?",
  text("You\u2019ll see each sheet with words missing, then whole lines, then an empty page.", after=8),
  choose("radio", "q8_start", "On the first round, hide this many words:", [
      ("20", "1 in 5"), ("40", "2 in 5"), ("60", "3 in 5")], cols=3),
  choose("radio", "q8_up", "To move up a level, I need:", [
      ("once", "One perfect run"), ("twice", "Two perfect runs in a row"),
      ("days", "Perfect runs on two different days"),
      ("ninety", "90% with no critical mistakes")]),
  choose("radio", "q8_down", "When I fail a level, send me:", [
      ("same", "Back to the same level"), ("one", "Down one level"), ("zero", "Back to the first level")]),
  box("q8_plateau", "When you memorize, what sticks right away and what keeps slipping: order, exact wording, numbers, or look-alike steps?"))

q(9, L, "How exact does an answer have to be?",
  text("The sheet says \u201cDirects application of manual stabilization of the injury.\u201d You write \u201chold the leg still.\u201d", after=8),
  choose("radio", "q9_steps", "For ordinary steps, that answer should be:", [
      ("wrong", "Wrong. I need the sheet\u2019s wording."),
      ("key", "Half right. I must hit the key words."),
      ("right", "Right. I know what to do.")]),
  choose("radio", "q9_critical", "For critical criteria and numbers, be:", [
      ("same", "The same as above"), ("strict", "Stricter: exact or it\u2019s wrong")]),
  choose("radio", "q9_order", "Right step, wrong place in the order:", [
      ("full", "Full credit"), ("half", "Half credit"), ("none", "No credit")], cols=3),
  box("q9_mixups", "Long bone needs the joints above and below. Joint needs the bones above and below. "
      "What other pairs do you mix up?"))

q(10, L, "What do you need after a miss?",
  text("Rank these from 1 (first) to 5 (last). Use each number once.", after=7),
  grid(["After a miss", "1", "2", "3", "4", "5"], [
      ("hint", "A hint and a second try", ""), ("answer", "The correct answer", ""),
      ("why", "Why it matters to the patient", ""),
      ("own", "I explain my own mistake", ""), ("copy", "I write it out by hand", "")],
       "q10", [204, 235, 266, 297, 328], rh=26),
  choose("radio", "q10_tone", "The feedback should sound like:", [
      ("examiner", "A cold examiner"), ("instructor", "A strict teacher"), ("partner", "A calm partner")], cols=3),
  box("q10_story", "Describe one correction you never forgot. Who gave it, how, and why did it stick?"))

q(11, L, "Where will you say it out loud?",
  text("Examiners score what they see and hear. You\u2019ll need to talk through every station.", after=8),
  choose("check", "q11_how", "How can you practice? Tick all that apply.", [
      ("record", "Recording myself and scoring it"), ("mic", "Letting the site listen through my mic"),
      ("partner", "Having someone read the examiner\u2019s lines"), ("mirror", "Talking alone, no recording")]),
  line("q11_partner", "Who can play patient or examiner, and on which days?"),
  choose("check", "q11_kit", "Equipment I can get my hands on:", [
      ("bvm", "BVM and airways"), ("o2", "Oxygen tank, mask"), ("aed", "AED trainer"),
      ("manikin", "CPR manikin"), ("splints", "Splints, cravats"), ("tq", "Tourniquet"),
      ("board", "Backboard, collar"), ("none", "None of these")], cols=2),
  box("q11_block", "What stops you from practicing out loud, and where can you go to do it anyway?"))

q(12, P, "How will you prove something is true?",
  text("Each research project will make you find, compare and defend an answer. The site won\u2019t be your only source.", after=8),
  line("q12_book", "Textbook title and edition"),
  line("q12_other", "Other sources you can open (state protocol, class slides, people)"),
  choose("radio", "q12_min", "Sources needed before I can submit:", [
      ("2", "Two"), ("3", "Three"), ("4", "Four")], cols=3),
  choose("radio", "q12_grade", "To pass a project, I should:", [
      ("write", "Write it up and cite each source"), ("teach", "Teach it to a real person and get their score"),
      ("defend", "Answer surprise questions on it, timed")]),
  box("q12_disagree", "Two sources disagree. How will you decide which to trust?"))

q(13, P, "How hard should the clock push you?",
  text("On your sheets, you must call for transport within 10 minutes for trauma and 15 minutes for medical.", after=8),
  choose("radio", "q13_clock", "Practice runs should use:", [
      ("real", "The real limit, from day 1"), ("shrink", "Extra time at first, then faster than the real limit"),
      ("fast", "Less than the real limit, from day 1")]),
  choose("radio", "q13_fail", "If I make a critical mistake mid-run:", [
      ("stop", "Stop me on the spot. The run scores zero."),
      ("finish", "Say nothing, let me finish, then show me the fail.")]),
  choose("check", "q13_rattle", "What rattles you most? Tick up to two.", [
      ("clock", "A ticking clock"), ("watched", "Being watched"),
      ("silence", "Silence, no feedback"), ("change", "The patient getting worse")], cols=2),
  box("q13_blank", "When your mind goes blank, what do you do in the next 10 seconds?"))

q(14, P, "Five sites. What is each one for?",
  text("Here\u2019s one way to split the work. Change any job you don\u2019t want, and give each site its own mood or world.", after=7),
  table(["Suggested job", "Your change, or \u201ckeep\u201d", "Mood or world"], [112, 230], [112, CW - 230], [
      ("q14_blanks", "Fill in the blanks"), ("q14_voice", "Say it out loud"),
      ("q14_calls", "Timed emergency calls"), ("q14_research", "Research projects"),
      ("q14_exam", "Full mock exam day")], rh=36, multi=True),
  choose("radio", "q14_shape", "Build them as:", [
      ("five", "Five separate websites"), ("one", "One website with five very different places inside")], after=6),
  choose("radio", "q14_device", "I\u2019ll mostly use:", [
      ("phone", "Phone"), ("computer", "Computer"), ("both", "Both equally")], cols=3, after=6),
  choose("radio", "q14_private", "Who can open it?", [
      ("me", "Only me"), ("link", "Anyone with the link")], cols=2, after=6),
  box("q14_map", "You said \u201cbased on the map.\u201d Did you mean the skill sheets, or something else?"))

q(15, P, "What would prove you earned it?",
  choose("radio", "q15_bar", "To finish the Piscine, I must pass a final mock exam with:", [
      ("80", "80% and no critical mistakes"), ("90", "90% and no critical mistakes"),
      ("100", "All 180 points and no critical mistakes")]),
  choose("radio", "q15_failfinal", "If I fail the final on day 14:", [
      ("again", "I retake it until I pass"), ("record", "The result stands, and I see what to fix")]),
  box("q15_moment", "It\u2019s the end of day 14 and you did it. What can you do that you can\u2019t do today?"),
  box("q15_letter", "Write to yourself on day 9, when you want to quit. The site will show you this."))

c.save()
