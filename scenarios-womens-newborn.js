// ============================================================
//  SimTrack — Women's & Newborn scenario pack
//  OB/GYN, Labour & Delivery and NICU, commissioned together.
//  Front door follows the OB-GYN Triage Policy (ED → OB-GYN triage):
//  ED nursing triage, MEOWS (SBP 100–140, HR 60–100, RR 12–20,
//  Temp 36–37.5, SpO2 ≥95), inclusion/exclusion checklist, OB acceptance,
//  transfer with handover.
//  priority: "core" = run before go-live · "wave2" = early operation
//  Revised against the AMH OB/GYN (DPP-OBG, APP-OBG, SOS-OBG-001) and
//  Nursery/NICU (DPP-NSY) policies. Scope follows SOS-OBG-001: preterm
//  32–36+6 weeks stays on site (Neonatal Special Care Unit); <32 weeks,
//  severe pre-eclampsia/eclampsia and uncontrolled haemorrhage are
//  stabilise-and-transfer. L&D triage threshold ≥24 weeks (DPP-OBG-002).
// ============================================================

const WNB_SCENARIOS = [
  // ── CORE ───────────────────────────────────────────────────
  {
    id: "WNB-ED-OB-TRIAGE", code: "OB-Triage", priority: "core",
    title: "ED Fast-Track to OB-GYN Triage — Labour Admission",
    department: "Emergency Department / OB-GYN Triage / Labor & Delivery",
    timing: { setup: 20, execution: 45, debrief: 25 },
    groups: ["ED Triage Nursing", "ED Physicians", "OB-GYN Physicians", "L&D / OB Triage Nursing", "Patient Services & Registration", "IT/Health IT (HIS)"],
    goal: "Validate the OB-GYN Triage Policy pathway end to end: ED nursing triage, MEOWS, inclusion/exclusion checklist, OB acceptance, transfer with handover to OB-GYN triage, and admission to Labour & Delivery.",
    content: {
      vignette: "A 27-year-old woman, G2P1 at 39 weeks, walks into the ED with regular painful contractions for 4 hours. She is alert and her MEOWS is normal. The ED triage nurse applies the OB-GYN triage checklist, the OB team accepts, and she is transferred to OB-GYN triage, where she is found to be in established labour and admitted to L&D.",
      patient: { age: 27, pmh: "G2P1 at 39 weeks, previous normal vaginal delivery, booked at AMH", allergies: "NKDA", vitals: "SBP 118 / DBP 74 | HR 88 | RR 16 | Temp 36.8°C | SpO2 99% RA (MEOWS normal) | contractions 3 in 10 min" },
      objectives: [
        "Policy Pathway: ED triage nurse confirms pregnancy ≥24 weeks (DPP-OBG-002), applies MEOWS and completes the Appendix A checklist (inclusion ALL, exclusion NONE).",
        "OB Acceptance: OB team informed and acceptance documented with time before the patient leaves ED.",
        "Handover & Transfer: Structured handover to OB-GYN triage; transfer time recorded (policy documentation: checklist, MEOWS, OB acceptance, transfer time).",
        "OB Triage: CTG started, maternal and fetal assessment documented in the HIS; decision to admit.",
        "Admission: ED encounter converted to an L&D inpatient encounter; maternity eligibility/insurance verified; labour room allocated and labour chart (partogram) opened in the HIS; L&D nurse notifies the Nursery/NICU nurse of the expected delivery."
      ],
      steps: [
        "Step 1 – ED Arrival & Triage: Registration; nursing triage confirms pregnancy and gestation (≥24 weeks).",
        "Step 2 – MEOWS: Vital signs entered; MEOWS normal on all parameters.",
        "Step 3 – Criteria: Appendix A checklist completed — obstetric complaint (uterine contractions), stable and alert, no exclusion.",
        "Step 4 – Contact OB: OB-GYN on call contacted; acceptance documented with name and time.",
        "Step 5 – Transfer: Patient transferred to OB-GYN triage with handover; transfer time recorded.",
        "Step 6 – OB Triage Assessment: Rapid initial assessment of stage of labour and risk; CTG applied; OB examination (cervix 5 cm); decision to admit documented.",
        "Step 7 – Admission: L&D encounter opened, eligibility verified, room allocated, labour chart started; ED encounter closed."
      ],
      debriefTopics: [
        "Was the Appendix A checklist available, completed in full and stored in the record?",
        "How long from ED arrival to OB acceptance, and from acceptance to arrival in OB-GYN triage?",
        "Did the handover give OB triage everything they needed (gestation, complaint, MEOWS, allergies)?",
        "What happens if OB does not accept, or OB triage is full? Was the escalation route clear?",
        "Was the encounter conversion from ED to L&D clean in the HIS (orders, billing, location)?"
      ]
    }
  },
  {
    id: "WNB-NVD-NEWBORN", code: "NVD-Newborn", priority: "core",
    title: "Normal Vaginal Delivery & Newborn Registration",
    department: "Labor & Delivery / Postnatal Ward / Newborn (Patient Services)",
    timing: { setup: 25, execution: 50, debrief: 25 },
    groups: ["L&D Midwifery & Nursing", "OB-GYN Physicians", "Neonatal / Paediatric Team", "Patient Services & Registration (Newborn)", "Laboratory & Blood Bank", "Pharmacy", "IT/Health IT (HIS)"],
    goal: "Validate the delivery-to-postnatal workflow, with particular focus on creating the newborn's record, linking mother and baby, newborn identification and the first newborn care, screening and notifications.",
    content: {
      vignette: "A 30-year-old woman, G3P2 at 40 weeks, Rh negative, progresses in labour and has a normal vaginal delivery of a healthy baby girl (3.3 kg). Mother and baby are transferred together to the postnatal ward after the first hour.",
      patient: { age: 30, pmh: "G3P2 at 40 weeks, blood group O Rh negative, GBS negative", allergies: "NKDA", vitals: "Maternal: BP 122/76 | HR 84 | afebrile · Newborn: Apgar 8 and 9, HR 140, RR 46, Temp 36.8°C" },
      objectives: [
        "Delivery Record: Birth time, mode, staff present, blood loss and perineal assessment documented in the HIS.",
        "Newborn Registration: Newborn MRN and encounter created promptly and linked to the mother's record; correct naming convention applied.",
        "Identification: Three matching ID bands (baby, mother, and baby's second band) plus the infant security tag applied before mother and baby are separated by any distance; band check on transfer.",
        "Newborn Care Orders: On the baby's own record — erythromycin eye prophylaxis within 1 hour, vitamin K IM within 6 hours, Hepatitis B vaccine within 24 hours (plus HBIG within 12 hours if the mother is HBsAg positive); metabolic and hearing screens ordered.",
        "Maternal Recovery: Observations, fundus and lochia every 15 min in the first hour and every 30 min in the second; stable for 1–2 hours before transfer to the postnatal ward.",
        "Rh Negative Pathway: Cord blood sent for group and DAT; anti-D ordered, issued by blood bank and given within the required time.",
        "Notifications: Birth notification completed; mother and baby transferred to the postnatal ward together with handover."
      ],
      steps: [
        "Step 1 – Second Stage: Delivery documented in real time; time of birth agreed and recorded.",
        "Step 2 – Immediate Newborn Care: Skin-to-skin; Apgar at 1 and 5 minutes; weight; erythromycin within the first hour; neonatal assessment documented.",
        "Step 3 – Registration: Patient Services creates the newborn MRN/encounter; mother-baby link confirmed in the HIS.",
        "Step 4 – Identification: Three ID bands and the security tag applied; two-person check.",
        "Step 5 – Orders: Newborn medications and screening ordered on the newborn record; administration documented.",
        "Step 6 – Rh Pathway: Cord blood labelled to the baby, sent to lab; anti-D requested for the mother.",
        "Step 7 – Transfer: After 1–2 hours of stable maternal observations, the mother-baby pair is handed over to the postnatal ward; birth notification submitted."
      ],
      debriefTopics: [
        "How long did it take to create the newborn record, and could orders be placed before it existed?",
        "Were any newborn orders or specimens placed on the mother's record by mistake?",
        "Were the three ID bands and the security tag applied before separation, and did they match on transfer?",
        "Were vitamin K, eye prophylaxis and Hep B given inside their time windows?",
        "Was cord blood labelled correctly and anti-D given in time?",
        "Who owns the birth notification, and was it completed?"
      ]
    }
  },
  {
    id: "WNB-ELECTIVE-CS", code: "Elective-CS", priority: "core",
    title: "Elective Caesarean — Antenatal Clinic to Postnatal Ward",
    department: "Obstetrics Outpatient / Operating Room / Postnatal Ward / NICU",
    timing: { setup: 25, execution: 50, debrief: 25 },
    groups: ["Antenatal Clinic (OB-GYN, Nursing)", "Pre-operative Assessment & Anaesthesia", "OR Nursing", "Neonatal Team", "Postnatal Ward Nursing", "Patient Services & Billing", "IT/Health IT (HIS)"],
    goal: "Validate the planned caesarean pathway from antenatal clinic booking through pre-operative preparation, theatre, newborn care at delivery and transfer of mother and baby to the postnatal ward.",
    content: {
      vignette: "A 34-year-old woman, G3P2 with two previous caesareans, is booked from the antenatal clinic for an elective repeat caesarean at 39 weeks. She is admitted on the morning of surgery, has a spinal anaesthetic and delivers a healthy baby boy.",
      patient: { age: 34, pmh: "G3P2, two previous LSCS, 39 weeks, low-lying placenta excluded on scan", allergies: "Penicillin (rash)", vitals: "BP 118/72 | HR 80 | Hb 11.8 g/dL | group and screen valid" },
      objectives: [
        "Booking: Surgery booked from clinic in the HIS; consent, pre-operative assessment and investigations scheduled.",
        "Pre-op: Admission on the day, fasting, WHO checklist and allergy documented (penicillin — alternative antibiotic prophylaxis).",
        "VTE: RCOG VTE risk score documented at admission; pneumatic compression devices on before surgery if high risk; LMWH timed around the spinal (no neuraxial within 10–12 h of a prophylactic dose).",
        "Theatre: Spinal anaesthesia with IV access (≥18G) and pre-procedure time-out; WHO surgical safety checklist; antibiotic prophylaxis documented.",
        "Newborn at Delivery: NICU nurse and senior neonatal physician present (mandatory for every caesarean); NICU notified before the case starts; newborn registration and ID bands completed in theatre.",
        "Transfer: Mother via recovery and baby (skin-to-skin where possible) transferred to the postnatal ward with handover."
      ],
      steps: [
        "Step 1 – Clinic: OB decision and booking in the HIS; theatre list slot confirmed.",
        "Step 2 – Pre-op Assessment: Anaesthesia review, bloods, group and screen; consent completed.",
        "Step 3 – Admission: Patient admitted on the morning of surgery; pre-op checklist and VTE risk score completed; Nursery/NICU notified of the list.",
        "Step 4 – Theatre: Sign-in, time-out, sign-out; spinal; prophylactic antibiotic (non-penicillin).",
        "Step 5 – Delivery: Baby delivered; neonatal assessment; newborn registered and banded in theatre.",
        "Step 6 – Recovery: Mother recovered in PACU; baby with mother or in the newborn area.",
        "Step 7 – Postnatal Ward: Mother-baby pair transferred and handed over; post-op orders active."
      ],
      debriefTopics: [
        "Did the booking from clinic reach the theatre list and pre-op assessment without manual chasing?",
        "Was the penicillin allergy visible at every step and the right antibiotic given?",
        "Was the newborn registered and banded before leaving theatre?",
        "Did the NICU nurse and neonatal physician arrive before knife-to-skin?",
        "Was the LMWH timing compatible with the spinal, and restarted at the right interval after surgery?",
        "Did billing capture the surgical package and the newborn separately?"
      ]
    }
  },
  {
    id: "WNB-PPH-MTP", code: "PPH-MTP", priority: "core",
    title: "Postpartum Haemorrhage & Massive Transfusion Protocol",
    department: "Labor & Delivery / Blood Bank / Laboratory / Operating Room / ICU",
    timing: { setup: 25, execution: 45, debrief: 30 },
    groups: ["L&D Midwifery & Nursing", "OB-GYN Physicians", "Anaesthesia", "Blood Bank & Laboratory", "Porters / Transport", "OR Team", "ICU", "Pharmacy"],
    goal: "Validate recognition and escalation of primary postpartum haemorrhage, activation of the massive transfusion protocol, blood product delivery, return to theatre and ICU admission.",
    content: {
      vignette: "Twenty minutes after a vaginal delivery, a 32-year-old woman (G4P3) bleeds heavily from an atonic uterus. Estimated blood loss rises past 1,500 mL despite first-line uterotonics. The team calls the obstetric emergency, activates the massive transfusion protocol and takes her to theatre.",
      patient: { age: 32, pmh: "G4P3, prolonged labour, oxytocin augmentation", allergies: "NKDA", vitals: "BP 84/50 | HR 132 | RR 26 | SpO2 96% | MEOWS triggering | EBL 1,500 mL and rising" },
      objectives: [
        "Recognition: PPH recognised early with measured (weighed) blood loss and MEOWS escalation; major PPH (>1,000 mL) triggers the multidisciplinary team using the PPH contact list (DPP-OBG-010-APX-A).",
        "Team Call: Obstetric emergency team called; roles assigned (leader, uterine massage, IV access, drugs, scribe); PPH trolley (OBG-EQ-10) brought to the bedside.",
        "Drugs: Uterotonics (oxytocin, ergometrine/carboprost as appropriate) and tranexamic acid given and documented with times.",
        "MTP: Cross-match 6 units; massive transfusion protocol activated; products given 1:1:1; no more than 3.5 L crystalloid before blood; sample labelling correct.",
        "Surgical Escalation: Bakri balloon, then B-Lynch, then hysterectomy only when agreed by two consultants (third consultant if they disagree) with consent documented.",
        "Decision & Review: If bleeding is not controlled, decide on stabilise-and-transfer (SOS-OBG-001); otherwise ICU with handover; formal case review for loss >1,500 mL; blood product traceability completed."
      ],
      steps: [
        "Step 1 – Recognition: Midwife notes heavy bleeding; blood loss measured; MEOWS escalates.",
        "Step 2 – Emergency Call: Obstetric emergency team arrives with the PPH trolley; fundal massage; two large-bore cannulas; bloods (cross-match 6 units, FBC, coag, fibrinogen).",
        "Step 3 – First-line Drugs: Uterotonics and tranexamic acid given; times recorded by scribe.",
        "Step 4 – MTP Activation: Call to blood bank; MTP pack 1 issued and collected by porter; products checked and transfused.",
        "Step 5 – Theatre: Examination under anaesthesia; Bakri balloon; B-Lynch considered; second consultant called in case hysterectomy is needed.",
        "Step 6 – Control Decision: Bleeding controlled → ICU; not controlled → stabilise-and-transfer decision documented and transfer process started.",
        "Step 7 – Stand-down: MTP stood down with blood bank; documentation, traceability and >1,500 mL case review completed."
      ],
      debriefTopics: [
        "How long from the MTP call to the first product at the bedside?",
        "Was blood loss measured rather than estimated?",
        "Were sample labelling and the bedside blood check maintained under pressure?",
        "Was the MTP formally stood down, and were unused products returned in time?",
        "Was crystalloid kept under 3.5 L before blood, and was the 1:1:1 ratio kept?",
        "Was the two-consultant rule for hysterectomy workable at night?"
      ]
    }
  },
  {
    id: "WNB-ECLAMPSIA", code: "Eclampsia", priority: "core",
    title: "Eclampsia on the Antenatal Ward — Stabilise & Transfer",
    department: "Antenatal Ward / Labor & Delivery / Obstetrics / Inter-facility Transfer",
    timing: { setup: 20, execution: 40, debrief: 25 },
    groups: ["Antenatal Ward Nursing", "OB-GYN Physicians", "Anaesthesia", "L&D Team", "Pharmacy", "Neonatal Team", "Transfer Coordination / Bed Management"],
    goal: "Validate the response to an eclamptic seizure and the stabilise-and-transfer pathway (eclampsia is a transfer criterion in SOS-OBG-001): obstetric emergency call, seizure management, magnesium sulphate, blood pressure control, referral and escorted inter-facility transfer.",
    content: {
      vignette: "A 24-year-old primigravida at 35 weeks, admitted with pre-eclampsia, complains of severe headache and then has a generalised tonic-clonic seizure on the antenatal ward. The nurse calls for help and the obstetric emergency team responds.",
      patient: { age: 24, pmh: "G1P0 at 35 weeks, pre-eclampsia on oral antihypertensive", allergies: "NKDA", vitals: "Post-ictal | BP 176/114 | HR 110 | SpO2 92% RA | FHR 110 bpm during seizure" },
      objectives: [
        "Immediate Care: Help called, left lateral position, airway and oxygen; seizure time recorded.",
        "Eclampsia Box: Eclampsia kit available on the ward and complete.",
        "Magnesium: Loading dose (4 g IV) and maintenance infusion prescribed and given per protocol; independent double-check; calcium gluconate available.",
        "BP Control: Severe hypertension treated within the protocol time frame; observations and reflexes monitored.",
        "Stabilise & Transfer: Fetal assessment; tertiary referral and acceptance documented; escorted transfer with magnesium running, monitoring and handover; neonatal team informed."
      ],
      steps: [
        "Step 1 – Seizure: Nurse calls the obstetric emergency; patient protected and positioned.",
        "Step 2 – Response: Team arrives; airway, oxygen, IV access; seizure stops.",
        "Step 3 – Magnesium: Loading dose drawn up from the eclampsia box; infusion started on a pump; double-check documented.",
        "Step 4 – Antihypertensive: IV antihypertensive given; BP repeated every 15 min.",
        "Step 5 – Monitoring: Magnesium monitoring chart (reflexes, RR, urine output) started.",
        "Step 6 – Stabilise: Moved to L&D for monitoring; CTG; consultant decides on transfer (delivery on site only if transfer is unsafe).",
        "Step 7 – Transfer: Referral, acceptance, escort (nurse + physician), transfer documents and handover; departure time recorded."
      ],
      debriefTopics: [
        "Was the eclampsia box on the ward, sealed and complete?",
        "How long from seizure to magnesium loading dose?",
        "Was the magnesium order and pump programming clear in the HIS?",
        "Were roles clear on a ward that does not routinely manage emergencies?",
        "How long from seizure to accepted transfer and departure? Who decides if she is too unstable to move?"
      ]
    }
  },
  {
    id: "WNB-SHOULDER-NICU", code: "SD-NICU", priority: "core",
    title: "Shoulder Dystocia → Neonatal Resuscitation → NICU Admission",
    department: "Labor & Delivery / NICU",
    timing: { setup: 25, execution: 45, debrief: 30 },
    groups: ["L&D Midwifery & Nursing", "OB-GYN Physicians", "Neonatal Resuscitation Team", "NICU Nursing & Physicians", "Respiratory Therapy", "Patient Services", "IT/Health IT (HIS)"],
    goal: "Validate the response to shoulder dystocia and the neonatal resuscitation that follows, including calling the neonatal team, resuscitaire readiness and admission of the baby to the AMH NICU with mother and baby records linked.",
    content: {
      vignette: "During delivery of a large baby to a diabetic mother, the head delivers but the shoulders do not. The midwife calls for help and the team performs shoulder dystocia manoeuvres. The baby is born floppy and apnoeic and needs neonatal resuscitation before admission to the NICU.",
      patient: { age: 35, pmh: "G2P1 at 40 weeks, controlled gestational diabetes, estimated fetal weight 4.3 kg", allergies: "NKDA", vitals: "Newborn: apnoeic, HR 80, floppy, pale · Apgar 2 at 1 min" },
      objectives: [
        "Obstetric Response: Shoulder dystocia called; time of head delivery recorded; HELPERR manoeuvres (30–60 seconds each, no fundal pressure) performed and documented on the shoulder dystocia form (DPP-OBG-011-APX-B).",
        "Neonatal Call: Senior neonatal physician called with the scripted urgent call ('We need a Senior Physician in L&D Room [x] for [reason] — URGENTLY') and arrives promptly.",
        "Resuscitation: Resuscitaire checked and ready; NRP-led ventilation and reassessment; times and Apgar scores recorded.",
        "NICU Admission: Baby registered and banded, then admitted to the NICU with handover; NICU admission orders active.",
        "HIE Screen: Cord gas and Criterion A/B for therapeutic hypothermia assessed; if eligible, passive cooling started and tertiary discussion begun within the 6-hour window (links to WNB-NICU-KFSHRC).",
        "Family & Records: Mother informed; mother-baby link maintained; debrief and incident reporting completed."
      ],
      steps: [
        "Step 1 – Recognition: Turtle sign; help called; head-to-body interval timing started.",
        "Step 2 – Manoeuvres: HELPERR — McRoberts, suprapubic pressure, internal manoeuvres; no fundal pressure; delivery.",
        "Step 3 – Neonatal Team: Team arrives; baby to resuscitaire; NRP initiated with ventilation breaths.",
        "Step 4 – Response: Heart rate rises over 100 with ventilation; baby starts breathing.",
        "Step 5 – Registration: Newborn MRN created and ID bands applied before leaving L&D.",
        "Step 6 – NICU: Transfer in transport incubator; cord gas reviewed; HIE criteria checked; NICU admission and handover; parents updated."
      ],
      debriefTopics: [
        "How long between the call for help and the neonatal team arriving?",
        "Was the resuscitaire checked and fully stocked?",
        "Was the head-to-body interval recorded accurately?",
        "Could NICU admission orders be placed before the newborn record existed?",
        "Was the HIE assessment done early enough to start cooling within 6 hours?"
      ]
    }
  },
  {
    id: "WNB-MATERNAL-ARREST", code: "Mat-Arrest", priority: "core",
    title: "Maternal Cardiac Arrest in L&D — Peri-mortem Caesarean",
    department: "Labor & Delivery / Emergency Response / Operating Room / NICU / ICU",
    timing: { setup: 30, execution: 40, debrief: 30 },
    groups: ["L&D Team", "Code Team (Code Green, dial 2222)", "OB-GYN Physicians", "Anaesthesia", "Neonatal Resuscitation Team", "ICU", "Pharmacy"],
    goal: "Validate maternal cardiac arrest management in L&D: Code Green activation, CPR with left uterine displacement, the resuscitative hysterotomy (peri-mortem caesarean) decision within 4 minutes and delivery by 5 minutes, and parallel neonatal resuscitation.",
    content: {
      vignette: "A 29-year-old woman at 37 weeks in early labour suddenly becomes breathless, then unresponsive with no pulse (suspected amniotic fluid embolism). The midwife starts CPR and calls Code Green. Without return of circulation, the team performs a resuscitative hysterotomy in the labour room.",
      patient: { age: 29, pmh: "G2P1 at 37 weeks, uncomplicated pregnancy", allergies: "NKDA", vitals: "Pulseless, apnoeic | PEA on monitor | fundus above umbilicus" },
      objectives: [
        "Activation: Code Green called via 2222 with correct location; obstetric and neonatal teams also called.",
        "CPR in Pregnancy: High-quality CPR with manual left uterine displacement; early airway by anaesthesia.",
        "Hysterotomy: Decision at 4 minutes without ROSC; delivery by 5 minutes in the room; equipment (pack, scalpel) immediately available.",
        "Neonate: Neonatal team receives the baby and resuscitates in parallel; NICU admission.",
        "Post-event: Maternal ROSC care and ICU transfer; CPR report form and documentation; staff debrief."
      ],
      steps: [
        "Step 1 – Collapse: Midwife confirms arrest, starts CPR, calls 2222 Code Green.",
        "Step 2 – Team Arrival: Leader identified; left uterine displacement; defibrillator attached; rhythm PEA.",
        "Step 3 – Four-minute Decision: OB leader announces hysterotomy; equipment opened in room.",
        "Step 4 – Delivery: Baby delivered by 5 minutes; handed to neonatal team.",
        "Step 5 – Resuscitation Continues: Maternal ALS continues; ROSC achieved.",
        "Step 6 – Disposition: Mother to OR/ICU, baby to NICU; records for both completed."
      ],
      debriefTopics: [
        "Was the 4–5 minute timeline met, and who kept time?",
        "Was the peri-mortem caesarean pack in L&D and could it be found immediately?",
        "Did Code Green bring the right people to L&D (obstetric anaesthesia, neonatal team)?",
        "How were two simultaneous resuscitations led and documented?"
      ]
    }
  },
  {
    id: "WNB-PP-SEPSIS", code: "PP-Sepsis", priority: "core",
    title: "Postpartum Sepsis on the Postnatal Ward → ICU",
    department: "Postnatal Ward / Rapid Response / ICU",
    timing: { setup: 20, execution: 40, debrief: 25 },
    groups: ["Postnatal Ward Nursing", "OB-GYN Physicians", "Rapid Response Team", "ICU", "Laboratory", "Pharmacy", "Neonatal / Paediatric Team"],
    goal: "Validate recognition of maternal deterioration with MEOWS on the postnatal ward, the sepsis bundle, rapid response escalation and ICU admission, while arranging safe care of the baby who stays behind.",
    content: {
      vignette: "On day 2 after an emergency caesarean, a 31-year-old woman becomes feverish, tachycardic and confused. MEOWS triggers. The nurse escalates, the sepsis bundle is started, and she deteriorates to septic shock requiring ICU admission. Her breastfed baby remains on the ward.",
      patient: { age: 31, pmh: "Day 2 post emergency LSCS for prolonged rupture of membranes", allergies: "NKDA", vitals: "Temp 39.2°C | HR 128 | BP 88/52 | RR 26 | SpO2 93% | lactate 4.1" },
      objectives: [
        "MEOWS Escalation: Triggering MEOWS escalated within the required time; rapid response called.",
        "Sepsis Bundle: Cultures, lactate, antibiotics and fluids within the target hour; times documented.",
        "ICU Admission: ICU consult, bed request and transfer with handover per the higher-level-care transfer protocol; VTE risk re-assessed on transfer to ICU.",
        "Baby Plan: Plan for the baby (care on ward, feeding with expressed milk, paediatric review) documented and owned.",
        "Communication: Family informed; infection control precautions applied."
      ],
      steps: [
        "Step 1 – Deterioration: Observations entered; MEOWS triggers alert.",
        "Step 2 – Escalation: OB on call and rapid response team called.",
        "Step 3 – Bundle: Sepsis order set; cultures, lactate, broad-spectrum antibiotics, fluids.",
        "Step 4 – ICU: Persistent hypotension; ICU accepts; bed request in HIS.",
        "Step 5 – Transfer: Mother to ICU; handover completed.",
        "Step 6 – Baby: Baby remains on postnatal ward with a named nurse; feeding plan agreed."
      ],
      debriefTopics: [
        "Did MEOWS trigger correctly in the HIS and was the escalation timely?",
        "Was the sepsis bundle completed within the hour?",
        "Who owned the baby once the mother left the ward?",
        "Is there a pathway for breast milk expression for mothers in ICU?"
      ]
    }
  },
  {
    id: "WNB-INFANT-SECURITY", code: "Infant-Sec", priority: "core",
    title: "Infant Security — Newborn Abduction Drill",
    department: "Postnatal Ward / NICU / Security / Hospital Grounds",
    timing: { setup: 30, execution: 30, debrief: 30 },
    groups: ["Postnatal Ward Nursing", "NICU Nursing", "Security", "Switchboard", "Facilities (doors, lifts, CCTV)", "Administration on call", "Patient Relations"],
    goal: "Validate the infant abduction response: alert activation, unit and hospital lockdown, exit monitoring, search, family support and communication, across both the postnatal ward and the NICU.",
    content: {
      vignette: "A mother on the postnatal ward returns from the shower to find her baby's cot empty. The nurse checks the band alarm log and finds an unrecognised person left the unit with a baby carrier. The infant abduction alert is called (Code Pink or AMH equivalent).",
      patient: { age: "Newborn, 1 day old", pmh: "Healthy term baby, rooming-in", allergies: "—", vitals: "N/A — security drill (use a simulation manikin)" },
      objectives: [
        "Alert: Infant abduction code called through switchboard with location and description.",
        "Lockdown: Exits, stairwells and lifts controlled within target time; CCTV reviewed.",
        "Search: Staff follow assigned search zones; infant security tag alarm checked; every baby on the unit accounted for against the three-band ID record.",
        "Family: Mother supported by a designated staff member; information controlled.",
        "Stand-down: Drill ended formally; incident report and police notification process tested on paper."
      ],
      steps: [
        "Step 1 – Discovery: Mother reports missing baby; nurse confirms and raises the alert.",
        "Step 2 – Switchboard: Code broadcast with description; security dispatched.",
        "Step 3 – Lockdown: Unit doors secured; hospital exits monitored; lifts controlled.",
        "Step 4 – Search: Search zones covered; suspect intercepted at a stairwell exit.",
        "Step 5 – Reunification: Baby identified by band match; returned to mother.",
        "Step 6 – Stand-down: Code cleared; documentation and debrief."
      ],
      debriefTopics: [
        "How long until all exits were covered?",
        "Did the band/tag alarm work and who received the alert?",
        "Did NICU and the postnatal ward know their roles?",
        "Was the mother supported and the information to other families controlled?"
      ]
    }
  },
  {
    id: "WNB-MB-DISCHARGE", code: "MB-Discharge", priority: "core",
    title: "Mother-Baby Joint Discharge",
    department: "Postnatal Ward / Patient Services / Pharmacy / Outpatient",
    timing: { setup: 20, execution: 40, debrief: 20 },
    groups: ["Postnatal Ward Nursing & Midwifery", "OB-GYN Physicians", "Paediatrician", "Pharmacy", "Patient Services & Billing", "Lactation / Health Education", "IT/Health IT (HIS)"],
    goal: "Validate the linked discharge of mother and baby: both discharge summaries, newborn screening completion, vaccination record, birth certificate/notification, medications, follow-up appointments and education.",
    content: {
      vignette: "A mother and her healthy term baby are ready for discharge 48 hours after a vaginal delivery. Both need to be discharged together, with the baby's screening, vaccinations, follow-up and paperwork complete.",
      patient: { age: "Mother 28 · Baby 2 days", pmh: "Normal vaginal delivery; baby with mild physiological jaundice (below treatment line)", allergies: "NKDA", vitals: "Stable mother and baby; baby feeding well, weight loss 6%" },
      objectives: [
        "Linked Discharge: Mother and baby discharged on the same day with separate discharge summaries on the correct records.",
        "Newborn Checks: The 10-point newborn discharge checklist completed — CCHD pulse oximetry at ≥24 hours, metabolic blood spot, hearing screen (ENT appointment booked before discharge if REFER), vaccines, jaundice assessment, feeding established.",
        "Maternal Criteria: Mother meets the postnatal discharge criteria; if on LMWH, the pharmacist teaches injection technique before discharge.",
        "Vaccination & Documents: Vaccination record and birth notification/certificate handed over.",
        "Follow-up: Postnatal and well-baby/jaundice follow-up booked in the HIS; baby seen within 48–72 hours when discharged by 48 hours.",
        "Education & Billing: Feeding, warning signs and car seat education given; final bills closed for both."
      ],
      steps: [
        "Step 1 – Discharge Decision: OB and paediatrician document readiness.",
        "Step 2 – Screening Check: Outstanding screens completed; results recorded on the baby's record.",
        "Step 3 – Medications: Mother's discharge medications dispensed; counselling given.",
        "Step 4 – Appointments: Follow-up booked for both.",
        "Step 5 – Documents: Birth documents, vaccination card, discharge summaries printed.",
        "Step 6 – Billing & Departure: Both encounters closed; ID bands checked at exit."
      ],
      debriefTopics: [
        "Could the baby be discharged without the mother (or vice versa) by mistake?",
        "Were any screening results missing at discharge, and who follows them up?",
        "Is a hearing REFER result turned into a booked ENT appointment before the family leaves?",
        "Was the birth notification/certificate process clear to the family?",
        "Were both bills correct and closed?"
      ]
    }
  },
  {
    id: "WNB-ECTOPIC", code: "Ectopic", priority: "core",
    title: "Ruptured Ectopic Pregnancy — ED to Emergency Gynae OR",
    department: "Emergency Department / Gynaecology / Operating Room / Blood Bank",
    timing: { setup: 20, execution: 45, debrief: 25 },
    groups: ["ED Nursing & Physicians", "OB-GYN Physicians", "Anaesthesia", "OR Team", "Laboratory & Blood Bank", "Radiology / Ultrasound"],
    goal: "Validate the ED pathway for early pregnancy (<24 weeks, managed in ED per DPP-OBG-002): ED physician assessment, gynae consult in ED, haemorrhagic shock management, and the stabilise-and-transfer versus on-site emergency surgery decision (ruptured ectopic is a stabilise-and-transfer pathway in OP-OBG-001).",
    content: {
      vignette: "A 26-year-old woman, 7 weeks since her last period, collapses at home with abdominal pain. In ED she is pale and hypotensive with a positive pregnancy test. Under 24 weeks, she stays in ED under the ED physician, who consults OB-GYN. Bedside ultrasound shows free fluid. She remains in shock despite resuscitation, so the consultant decides she is too unstable to transfer and she goes to theatre on site for a ruptured ectopic pregnancy.",
      patient: { age: 26, pmh: "G2P0+1, previous pelvic infection, blood group A Rh negative", allergies: "NKDA", vitals: "BP 82/48 | HR 128 | RR 24 | SpO2 97% | urine hCG positive" },
      objectives: [
        "Policy Pathway: Pregnancy <24 weeks correctly kept in ED under the ED physician; OB-GYN consulted in ED.",
        "Resuscitation: Two large-bore cannulas, crossmatch, fluids/blood; MTP considered.",
        "Diagnosis: Quantitative hCG and bedside ultrasound without delaying surgery.",
        "Transfer Decision: Stabilise-and-transfer considered first; the decision to operate on site because she is too unstable to move is made by the consultant and documented with the reason.",
        "Theatre: Emergency consent, OR activation, anaesthesia; decision-to-theatre time recorded.",
        "Rh Negative: Anti-D requirement identified and actioned post-operatively."
      ],
      steps: [
        "Step 1 – Triage: Pregnancy confirmed; gestation <24 weeks → stays in ED.",
        "Step 2 – ED Physician: Shock recognised; resuscitation; bloods and crossmatch.",
        "Step 3 – Consult: OB-GYN consulted in ED; bedside ultrasound; transfer vs on-site surgery decision documented.",
        "Step 4 – OR Activation: Emergency case booked; consent; transfer to OR.",
        "Step 5 – Surgery: Laparoscopy/laparotomy; blood products as needed.",
        "Step 6 – Post-op: Ward admission; anti-D given; histopathology sent."
      ],
      debriefTopics: [
        "Was the <24 weeks rule applied correctly at triage?",
        "Was transfer considered, and is it clear who decides a patient is too unstable to move?",
        "How long from arrival to OB-GYN review and to theatre?",
        "Was the Rh negative status picked up and anti-D given?"
      ]
    }
  },
  {
    id: "WNB-PRETERM-NICU", code: "Preterm-NICU", priority: "core",
    title: "Preterm Labour → Preterm Delivery → NICU Admission",
    department: "Emergency Department / OB-GYN Triage / Labor & Delivery / NICU",
    timing: { setup: 30, execution: 50, debrief: 30 },
    groups: ["ED Triage Nursing", "OB-GYN Physicians", "L&D Team", "NICU Physicians & Nursing", "Respiratory Therapy", "Pharmacy", "IT/Health IT (HIS)"],
    goal: "Validate the late-preterm birth pathway within AMH scope (32–36+6 weeks, SOS-OBG-001): OB-GYN triage acceptance, antenatal steroids and GBS prophylaxis, early NICU notification, preterm resuscitation and admission to the Neonatal Special Care Unit.",
    content: {
      vignette: "A 28-year-old woman at 33 weeks comes to the ED with regular contractions. MEOWS is normal and she meets the triage criteria; OB accepts and she is transferred to OB-GYN triage. She is in established preterm labour. Steroids and GBS prophylaxis are given, the NICU is notified on admission and counsels the parents, and the baby is born 3 hours later and admitted to the NICU.",
      patient: { age: 28, pmh: "G1P0 at 33 weeks, GBS unknown", allergies: "NKDA", vitals: "Mother: MEOWS normal, contractions 4 in 10 min, cervix 4 cm · Newborn: 2.0 kg, grunting with weak respiratory effort" },
      objectives: [
        "Front Door: ED triage checklist and OB acceptance per policy; transfer to OB-GYN triage.",
        "Antenatal Care: Betamethasone 12 mg IM (two doses 24 hours apart) and GBS prophylaxis (ampicillin 2 g IV then 1 g every 4 hours) given with times documented; magnesium neuroprotection correctly not given (24–32 weeks only).",
        "NICU Notification: Neonatologist notified on admission (formal consult in the EMR) and again at 8–9 cm; antenatal counselling documented; NICU bed and staff confirmed.",
        "Preterm Resuscitation: Senior neonatal physician attends (<35 weeks); delayed cord clamping 30–60 seconds; thermal care; CPAP/surfactant readiness.",
        "Admission: Newborn registered and admitted to the NICU; mother's and baby's records linked; transfer only if needs exceed AMH scope (<32 weeks equivalent care, surgery, cooling)."
      ],
      steps: [
        "Step 1 – ED Triage: Checklist complete; OB accepts; transfer to OB-GYN triage.",
        "Step 2 – OB Assessment: Preterm labour confirmed; admitted to L&D.",
        "Step 3 – Medications: Betamethasone and ampicillin ordered and given; NICU notified on admission.",
        "Step 4 – NICU Consult: Neonatologist counsels parents; NICU prepares the admission space.",
        "Step 5 – Delivery: NICU re-notified at 8–9 cm; senior neonatal physician attends; delayed cord clamping; stabilisation at the resuscitaire.",
        "Step 6 – NICU Admission: Transport incubator to NICU; admission orders; parents updated."
      ],
      debriefTopics: [
        "Did the NICU know about the delivery early enough to prepare?",
        "Were steroids and GBS antibiotics given in time, and is the timing visible in the record?",
        "Did the team know magnesium is not indicated at 33 weeks?",
        "Was the baby kept warm at birth and on transfer?",
        "Is the 32-week line (stay vs in-utero transfer) clear to ED, OB triage and the NICU?"
      ]
    }
  },
  {
    id: "WNB-POSTNATAL-NICU", code: "PN-to-NICU", priority: "core",
    title: "Well Baby Deteriorates on the Postnatal Ward → NICU",
    department: "Postnatal Ward / NICU / Laboratory",
    timing: { setup: 20, execution: 40, debrief: 25 },
    groups: ["Postnatal Ward Nursing", "Paediatrician / Neonatal Team", "NICU Nursing", "Laboratory", "Patient Services"],
    goal: "Validate recognition and escalation of a newborn deteriorating while rooming-in, admission from the postnatal ward to the NICU, and keeping the mother informed and involved while she stays on the ward.",
    content: {
      vignette: "At 6 hours old, the baby of a mother with diabetes is jittery and feeding poorly. The bedside glucose is 30 mg/dL and the baby has grunting respirations. The nurse escalates to the neonatal team, who admit the baby to the NICU.",
      patient: { age: "Newborn, 6 hours", pmh: "Term, infant of a diabetic mother, birth weight 4.1 kg", allergies: "—", vitals: "Glucose 30 mg/dL | RR 72 with grunting | SpO2 92% | Temp 36.4°C" },
      objectives: [
        "Recognition: Infant of a diabetic mother screened per DPP-NSY-007 (first check by 1 hour, then hourly for 4 hours); jitteriness and grunting recognised as nursery-to-NICU triggers.",
        "Escalation: Neonatal team reviews promptly; decision to admit documented.",
        "Treatment: Symptomatic hypoglycaemia treated immediately with IV 10% dextrose (optional 2 mL/kg minibolus), rechecked at 30 minutes, target 36–108 mg/dL; times documented.",
        "Transfer: Baby moved from the mother's room to the NICU with band check and handover; NICU encounter opened.",
        "Mother: Mother informed, accompanies or visits; feeding/expressing plan agreed."
      ],
      steps: [
        "Step 1 – Concern: Nurse notes jitteriness and poor feeding; checks glucose.",
        "Step 2 – Escalation: Neonatal team called; assessment documented.",
        "Step 3 – Recognition: Symptomatic (jittery, grunting) → not a feeding-only case; neonatal team decides on IV treatment.",
        "Step 4 – Admission Decision: NICU admission; IV access; 10% dextrose at 80 mL/kg/day; glucose rechecked in 30 minutes.",
        "Step 5 – Transfer: Band check; baby moved to NICU; location updated in HIS.",
        "Step 6 – Family: Mother updated; expressing support arranged."
      ],
      debriefTopics: [
        "Was the newborn early warning tool used and did it trigger?",
        "How long from first concern to NICU admission?",
        "Did the baby's location and responsible team update correctly in the HIS?",
        "Was the mother kept informed and supported to express milk?"
      ]
    }
  },
  {
    id: "WNB-NICU-CODE", code: "NICU-Code", priority: "core",
    title: "Neonatal Arrest in the NICU (NRP-led Silent Code)",
    department: "NICU / Emergency Response",
    timing: { setup: 20, execution: 30, debrief: 30 },
    groups: ["NICU Nursing & Physicians", "Respiratory Therapy", "Pharmacy", "Code Team (Code Blue, dial 2222 — escalation)"],
    goal: "Validate the NICU silent-code response to a neonatal arrest with NRP: unit team roles, ventilation-first resuscitation, compressions and weight-based adrenaline via umbilical line, escalation to 2222 when needed, and documentation. Doubles as the CPR Committee mock code for area A005 (NICU).",
    content: {
      vignette: "A 32-week baby, 2 days old on CPAP, becomes bradycardic and apnoeic. Heart rate falls below 60 despite effective ventilation. The NICU team runs the silent code, intubates, starts compressions and gives adrenaline via an emergency umbilical venous catheter.",
      patient: { age: "Newborn, 2 days (32 weeks)", pmh: "Preterm, respiratory distress syndrome, on CPAP", allergies: "—", vitals: "HR 50 | SpO2 60% | apnoeic | weight 1.6 kg" },
      objectives: [
        "Silent Code: NICU named silent-code roles take position; escalation to 2222 Code Blue considered and timed.",
        "Ventilation First: Effective PPV with MR SOPA corrective steps before compressions.",
        "Compressions & Drugs: 3:1 compressions when HR <60; adrenaline drawn up by weight and given via UVC; doses double-checked.",
        "Equipment: Neonatal resuscitation equipment, UVC kit and drug chart available; baby on continuous cardiac and SpO2 monitoring with alarm limits set to the unit target (91–95%).",
        "Documentation: Event recorded on the CPR report form; parents supported; CPR Committee checklist completed."
      ],
      steps: [
        "Step 1 – Deterioration: Monitor alarm; nurse starts PPV and calls the silent code.",
        "Step 2 – Team: Roles assigned (leader, airway, compressions, drugs, recorder).",
        "Step 3 – Airway: MR SOPA; intubation; HR still <60.",
        "Step 4 – Compressions: 3:1 compressions; emergency UVC inserted.",
        "Step 5 – Drugs: Weight-based adrenaline given; HR recovers.",
        "Step 6 – Post-event: Stabilisation; parents updated; debrief and documentation."
      ],
      debriefTopics: [
        "Were ventilation corrective steps completed before compressions?",
        "How long to UVC access and the first adrenaline dose?",
        "Was the weight-based dose calculated and checked correctly?",
        "Was escalation to 2222 considered, and is the threshold clear?"
      ]
    }
  },
  {
    id: "WNB-PRECIP-ED", code: "ED-Birth", priority: "core",
    title: "Imminent Delivery in ED — Precipitous Birth",
    department: "Emergency Department / Labor & Delivery / NICU",
    timing: { setup: 25, execution: 40, debrief: 25 },
    groups: ["ED Triage Nursing", "ED Physicians", "OB-GYN Physicians", "L&D Midwifery", "Neonatal Team", "Patient Services", "IT/Health IT (HIS)"],
    goal: "Validate the policy exclusion for imminent delivery: the patient stays in ED, the ED team manages a precipitous birth with the emergency delivery pack while OB and the neonatal team are called to ED, and mother and newborn are registered and moved safely.",
    content: {
      vignette: "A 33-year-old woman, G4P3 at 38 weeks, arrives in ED pushing. The triage nurse is concerned that delivery is imminent — an exclusion under the OB-GYN triage policy — so she is not transferred. She delivers in the ED resuscitation bay before OB arrives.",
      patient: { age: 33, pmh: "G4P3 at 38 weeks, previous fast labours", allergies: "NKDA", vitals: "BP 128/80 | HR 104 | urge to push, head visible" },
      objectives: [
        "Policy Exclusion: Nurse's concern of imminent delivery → remains in ED under the ED physician; OB called to ED.",
        "ED Readiness: Emergency delivery pack and neonatal resuscitation equipment available in ED and complete.",
        "Delivery: ED team supports the birth; time of birth recorded; third stage and bleeding managed.",
        "Newborn: Neonatal team attends ED; newborn registered and banded in ED.",
        "Transfer: Mother and baby moved from ED to L&D/postnatal (and baby to NICU if needed) with handover."
      ],
      steps: [
        "Step 1 – Triage: Nurse recognises imminent delivery; patient moved to resus bay; policy exclusion documented.",
        "Step 2 – Calls: ED physician; OB and senior neonatal physician called to ED with the scripted urgent call.",
        "Step 3 – Birth: Delivery with the ED pack; baby dried, warmed, skin-to-skin.",
        "Step 4 – Neonatal Check: Neonatal team assesses; Apgar at 1 and 5 minutes; routine newborn care (eye prophylaxis within 1 hour, vitamin K) started or handed over.",
        "Step 5 – Registration: Newborn MRN created from ED; ID bands applied.",
        "Step 6 – Transfer: Mother and baby transferred to L&D/postnatal; ED encounter closed."
      ],
      debriefTopics: [
        "Was the imminent delivery exclusion recognised and acted on immediately?",
        "Was the emergency delivery pack in ED and complete?",
        "How long did OB and the neonatal team take to reach ED?",
        "Can a newborn be registered from the ED, and was it done before moving?"
      ]
    }
  },
  {
    id: "WNB-TRAUMA-PREG", code: "Preg-Trauma", priority: "core",
    title: "Minor Trauma in Pregnancy — ED Clearance to OB Triage Monitoring",
    department: "Emergency Department / OB-GYN Triage / Blood Bank",
    timing: { setup: 20, execution: 40, debrief: 25 },
    groups: ["ED Nursing & Physicians", "OB-GYN Physicians", "OB Triage Nursing", "Laboratory & Blood Bank", "Radiology"],
    goal: "Validate the policy pathway for minor trauma in pregnancy: ED clearance of a vitally stable patient, then transfer to labour room triage for prolonged fetal monitoring and observation.",
    content: {
      vignette: "A 25-year-old woman at 31 weeks is brought to ED after a low-speed car collision. She is vitally stable with mild abdominal tenderness from the seatbelt. The ED team clears her, then she is shifted to labour room triage for prolonged CTG monitoring.",
      patient: { age: 25, pmh: "G1P0 at 31 weeks, blood group B Rh negative", allergies: "NKDA", vitals: "BP 116/72 | HR 92 | RR 18 | Temp 36.7°C | SpO2 99% (MEOWS normal) | FHR 145" },
      objectives: [
        "ED Clearance: Trauma assessment by the ED physician (with left lateral tilt) documented before transfer.",
        "OB Acceptance: OB informed and accepts per policy; handover and transfer time recorded.",
        "Prolonged Monitoring: CTG for an extended period (typically at least 4 hours) with contraction and bleeding checks; any vaginal bleeding at >24 weeks → admit to L&D, no vaginal examination until placenta praevia is excluded, cross-match 4 units (DPP-OBG-009).",
        "Rh Negative: Kleihauer test and anti-D given within 72 hours.",
        "Disposition: Discharge or admission decision with safety-net advice documented."
      ],
      steps: [
        "Step 1 – ED Arrival: Primary survey in left lateral tilt; injuries minor.",
        "Step 2 – Clearance: ED physician documents trauma clearance.",
        "Step 3 – OB Acceptance: Checklist and OB acceptance; transfer to labour room triage.",
        "Step 4 – Monitoring: Prolonged CTG; observations; bleeding and contractions monitored.",
        "Step 5 – Rh Pathway: Kleihauer and anti-D ordered and given.",
        "Step 6 – Decision: CTG reassuring; discharged with advice and follow-up."
      ],
      debriefTopics: [
        "Was ED clearance clearly documented before the move?",
        "Did OB triage know how long to monitor and what would trigger escalation?",
        "If she had started bleeding, would anyone have done a vaginal examination before the scan?",
        "Was the Rh negative pathway completed?"
      ]
    }
  },

  // ── SECOND WAVE ────────────────────────────────────────────
  {
    id: "WNB-IOL", code: "IOL", priority: "wave2",
    title: "Induction of Labour — Oxytocin High-Alert Infusion",
    department: "Antenatal Ward / Labor & Delivery / Pharmacy",
    timing: { setup: 20, execution: 45, debrief: 25 },
    groups: ["Antenatal & L&D Midwifery", "OB-GYN Physicians", "Pharmacy", "Clinical Engineering (pumps)", "IT/Health IT (HIS)"],
    goal: "Validate the scheduled induction pathway: booking and admission, cervical ripening, oxytocin as a high-alert medication (order, pump library, double-check, titration) and the response to uterine tachysystole.",
    content: {
      vignette: "A 31-year-old woman at 41+3 weeks is admitted for a booked induction. After cervical ripening and artificial rupture of membranes, oxytocin is started. Two hours later she has six contractions in 10 minutes with fetal heart rate decelerations.",
      patient: { age: 31, pmh: "G1P0 at 41+3 weeks, post-dates", allergies: "NKDA", vitals: "BP 120/78 | HR 86 | 6 contractions in 10 min | FHR decelerations" },
      objectives: [
        "Booking & Admission: Induction booked and admitted on time; indication documented.",
        "High-Alert Medication: Oxytocin ordered with the standard concentration; pump drug library used; independent double-check.",
        "Titration: Rate changes and CTG review documented at set intervals.",
        "Tachysystole: Oxytocin stopped, OB reviews, tocolysis considered; documented with times."
      ],
      steps: [
        "Step 1 – Admission: Booked IOL admitted; consent and baseline CTG.",
        "Step 2 – Ripening: Prostaglandin given; reassessment.",
        "Step 3 – Oxytocin: Order verified by pharmacy; pump programmed from the library; double-check.",
        "Step 4 – Tachysystole: Excessive contractions recognised; oxytocin stopped.",
        "Step 5 – Review: OB review; plan documented."
      ],
      debriefTopics: [
        "Was the oxytocin concentration standardised and in the pump library?",
        "Were titration steps and CTG reviews documented on time?",
        "Was tachysystole recognised and acted on promptly?",
        "For a woman with a previous caesarean (VBAC), would oxytocin be discussed with the RAP first, as DPP-OBG-008 requires?"
      ]
    }
  },
  {
    id: "WNB-NICU-KFSHRC", code: "NICU-Transfer", priority: "wave2",
    title: "NICU → KFSHRC Higher-Care Neonatal Transfer",
    department: "NICU / Inter-facility Transfer / KFSHRC",
    timing: { setup: 25, execution: 45, debrief: 25 },
    groups: ["NICU Physicians & Nursing", "Respiratory Therapy", "Neonatal Transport Team", "Transfer Coordination / Bed Management", "Patient Services", "IT/Health IT (HIS)"],
    goal: "Validate escalation of a neonate needing care beyond AMH's secondary-level scope (DPP-NSY-018/020): cooling eligibility, referral and acceptance, 'cool on the way', the AMH neonatal transport team and pre-departure checklist, SBAR handover and family communication.",
    content: {
      vignette: "A term baby born after a difficult delivery has moderate encephalopathy and meets criteria for therapeutic cooling, which is provided at KFSHRC. The NICU confirms Criterion A and B, starts cooling with rectal temperature monitoring, obtains KFSHRC acceptance and sends the baby with the AMH neonatal transport team inside the 6-hour window.",
      patient: { age: "Newborn, 2 hours", pmh: "Term, prolonged second stage, Apgar 3 and 5, cord pH 6.95", allergies: "—", vitals: "Lethargic, hypotonic | HR 150 | Temp 34.5°C (passive cooling) | ventilated" },
      objectives: [
        "Recognition: ≥35 weeks, <6 hours old; Criterion A (e.g. cord pH <7.0) and Criterion B (moderate-severe encephalopathy) documented.",
        "Referral: KFSHRC referral with the clinical summary; signed acceptance letter obtained before departure; consent for transfer documented.",
        "Preparation: Cooling to 33.5 °C (33–34 °C) with continuous rectal temperature; transport team of physician + transport nurse + RT (ventilated = high-risk); pre-departure checklist (DPP-NSY-020-APX-A) completed; Nursing Supervisor, Case Manager and ED notified.",
        "Handover: Medical record, SBAR transfer form and acceptance letter sent with the baby; SBAR handover at KFSHRC documented.",
        "Family: Parents counselled and consented; mother's ongoing care coordinated."
      ],
      steps: [
        "Step 1 – Assessment: Neonatologist documents cooling criteria.",
        "Step 2 – Referral: KFSHRC contacted; accepting consultant documented.",
        "Step 3 – Preparation: Cooling with rectal probe; lines; transport incubator and ventilator checked; APX-A checklist.",
        "Step 4 – Team & Documents: Physician, nurse and RT assemble; ambulance request; SBAR form and acceptance letter ready.",
        "Step 5 – Departure: Baby leaves within the time window; NICU encounter closed as transfer out."
      ],
      debriefTopics: [
        "Is it clear which neonates AMH NICU keeps and which go to KFSHRC?",
        "Was the acceptance letter in hand before the baby left?",
        "Was core temperature kept at 33–34 °C during transport?",
        "How long did referral and transport take versus the 6-hour cooling window?",
        "Did the transfer-out documentation flow correctly in the HIS?"
      ]
    }
  },
  {
    id: "WNB-EOS", code: "Neo-Sepsis", priority: "wave2",
    title: "Early-Onset Neonatal Sepsis — NICU Workup & Antibiotics",
    department: "NICU / Laboratory / Pharmacy",
    timing: { setup: 20, execution: 40, debrief: 25 },
    groups: ["NICU Physicians & Nursing", "Laboratory (micro & haematology)", "Pharmacy", "L&D Team"],
    goal: "Validate the neonatal sepsis pathway: maternal risk factors passed from L&D, neonatal blood culture and labs from small-volume samples, weight-based antibiotic ordering, pharmacy verification and administration within the target time.",
    content: {
      vignette: "A baby born at 37 weeks to a mother with intrapartum fever (chorioamnionitis) develops tachypnoea and temperature instability at 4 hours old. The NICU admits the baby for a sepsis workup and antibiotics.",
      patient: { age: "Newborn, 4 hours", pmh: "37 weeks; maternal fever 38.6°C in labour; membranes ruptured 20 hours", allergies: "—", vitals: "RR 70 | HR 175 | Temp 37.9°C | weight 2.9 kg" },
      objectives: [
        "Risk Handover: Maternal sepsis risk factors visible on the baby's record from L&D.",
        "Sampling: Blood culture and labs collected with correct neonatal volumes and labels.",
        "Antibiotics: Weight-based antibiotics ordered, verified by pharmacy and given within the target hour.",
        "Isolation: Transmission-based precautions applied when infection is suspected; IPC consulted for the mother-infant plan (DPP-NSY-014).",
        "Follow-up: Culture results reviewed and antibiotic duration decision documented."
      ],
      steps: [
        "Step 1 – Recognition: Nurse escalates; NICU admission.",
        "Step 2 – Workup: Culture and labs collected and labelled.",
        "Step 3 – Antibiotics: Order entered by weight; pharmacy verifies; first dose given.",
        "Step 4 – Monitoring: Observations; results tracked.",
        "Step 5 – Review: 36–48 hour review documented."
      ],
      debriefTopics: [
        "Did maternal risk factors reach the neonatal team without being asked?",
        "Were neonatal sample volumes and labels right first time?",
        "Was the first antibiotic dose within the hour?"
      ]
    }
  },
  {
    id: "WNB-EBM", code: "NICU-EBM", priority: "wave2",
    title: "Expressed Breast Milk Handling in the NICU",
    department: "NICU / Infection Control / Food Service",
    timing: { setup: 15, execution: 35, debrief: 25 },
    groups: ["NICU Nursing", "Lactation", "Infection Control", "Food Service / Milk Room", "Patient Safety & Quality"],
    goal: "Validate the expressed breast milk pathway: collection, labelling with the baby's identifiers, storage temperatures, bedside two-person check before feeding, and the response to a wrong-milk event.",
    content: {
      vignette: "Two mothers bring expressed milk to the NICU on the same morning. During a busy shift, a bottle for one baby is placed in the wrong bin and is nearly given to another baby before the bedside check catches it.",
      patient: { age: "Two NICU babies", pmh: "Preterm babies on enteral feeds of expressed breast milk", allergies: "—", vitals: "Stable" },
      objectives: [
        "Labelling: Milk labelled with the baby's name, MRN, date and time of expression (barcode where available).",
        "Storage: Fridge/freezer temperature logs current; storage by baby.",
        "Bedside Check: Two-person or barcode check before every feed.",
        "Wrong-Milk Response: Near miss reported; if given, infection control and family disclosure process followed."
      ],
      steps: [
        "Step 1 – Collection: Mothers express; milk labelled.",
        "Step 2 – Storage: Milk stored in the correct baby's bin; temperature log checked.",
        "Step 3 – Preparation: Feed prepared for baby A.",
        "Step 4 – Check: Bedside check identifies mismatch.",
        "Step 5 – Reporting: Incident report; process review."
      ],
      debriefTopics: [
        "Are labels printed from the HIS or handwritten?",
        "Would the check have caught the error under real pressure?",
        "Is the wrong-milk disclosure and screening process clear?"
      ]
    }
  },
  {
    id: "WNB-NICU-RAD", code: "NICU-Rad", priority: "wave2",
    title: "NICU Portable X-ray — Line & Tube Position Check",
    department: "NICU / Radiology",
    timing: { setup: 15, execution: 30, debrief: 20 },
    groups: ["NICU Physicians & Nursing", "Radiology (radiographers, radiologist)", "IT/Health IT (PACS/HIS)"],
    goal: "Validate portable imaging in the NICU: order entry for a neonate, radiographer response, radiation safety and incubator positioning, image availability in PACS and the report confirming line and tube position.",
    content: {
      vignette: "After an umbilical venous catheter and endotracheal tube are placed in a 33-week baby with respiratory distress, the neonatologist orders an urgent portable chest and abdominal X-ray. Policy says the line is not used until the tip position is confirmed on X-ray.",
      patient: { age: "Newborn, 1 day (33 weeks)", pmh: "Preterm, ventilated, new UVC", allergies: "—", vitals: "Stable on ventilator | weight 1.9 kg" },
      objectives: [
        "Order: Urgent portable X-ray ordered on the neonate's record with the clinical question.",
        "Response: Radiographer attends within the target time; neonatal positioning in the incubator.",
        "Safety: Radiation protection for staff and nearby babies.",
        "Result: Image in PACS; UVC/ETT tip position confirmed and documented before the line is used (DPP-NSY-015/016); external catheter marking recorded.",
        "Line Care: Dressing and administration-set change dates documented (sets 72–96 hours; TPN/lipid sets every 24 hours)."
      ],
      steps: [
        "Step 1 – Order: Portable X-ray ordered.",
        "Step 2 – Attendance: Radiographer arrives with mobile unit.",
        "Step 3 – Imaging: Positioning; radiation safety; image taken.",
        "Step 4 – Review: Image available; neonatologist reviews; radiology report.",
        "Step 5 – Action: Line position accepted (or adjusted and re-imaged); infusion started only after confirmation; documentation completed."
      ],
      debriefTopics: [
        "How long from order to image to report?",
        "Was radiation safety managed for neighbouring incubators?",
        "Did the order and image attach to the newborn, not the mother?"
      ]
    }
  },
  {
    id: "WNB-STILLBIRTH", code: "Stillbirth", priority: "wave2",
    title: "Intrauterine Fetal Death & Stillbirth — Bereavement Pathway",
    department: "OB-GYN Triage / Labor & Delivery / Morgue / Administration",
    timing: { setup: 20, execution: 45, debrief: 30 },
    groups: ["OB-GYN Physicians", "L&D Midwifery", "Social Work / Patient Relations", "Laboratory & Histopathology", "Morgue", "Administration (registration)", "Patient Services"],
    goal: "Validate the stillbirth pathway: confirmation of fetal death, compassionate communication, induction and delivery, memory-making, investigations, stillbirth documentation and registration, morgue transfer and follow-up.",
    content: {
      vignette: "A 29-year-old woman at 34 weeks presents to ED with absent fetal movements for a day. She meets the triage criteria and is transferred to OB-GYN triage, where ultrasound confirms intrauterine fetal death. She is induced and delivers a stillborn baby.",
      patient: { age: 29, pmh: "G2P1 at 34 weeks", allergies: "NKDA", vitals: "MEOWS normal | no fetal heart on ultrasound" },
      objectives: [
        "Confirmation: Fetal death confirmed by ultrasound by two clinicians and documented.",
        "Communication: Breaking bad news in a private space; family supported; bereavement contact assigned.",
        "Delivery & Care: Induction plan; delivery in a bereavement-appropriate room; memory-making offered.",
        "Investigations & Records: Placental histology, consented investigations; stillbirth documented and registered correctly (not as a live birth).",
        "Morgue & Follow-up: Transfer to the morgue with identification; release process; follow-up appointment booked."
      ],
      steps: [
        "Step 1 – Triage: Absent fetal movement → OB-GYN triage per policy.",
        "Step 2 – Ultrasound: IUFD confirmed; family informed.",
        "Step 3 – Plan: Induction; bereavement room.",
        "Step 4 – Delivery: Stillborn baby delivered; memory-making.",
        "Step 5 – Records: Stillbirth documentation and registration; investigations sent.",
        "Step 6 – Morgue: Identification and transfer; follow-up booked."
      ],
      debriefTopics: [
        "Does the HIS distinguish stillbirth from live birth correctly, with no newborn MRN created by mistake?",
        "Was the family's privacy protected on a busy unit?",
        "Was the morgue identification and release process clear?"
      ]
    }
  },
  {
    id: "WNB-EPL", code: "EPL", priority: "wave2",
    title: "Early Pregnancy Loss — Gynae Assessment to Surgical Management",
    department: "Emergency Department / Gynaecology Outpatient / Operating Room",
    timing: { setup: 20, execution: 40, debrief: 20 },
    groups: ["ED Nursing & Physicians", "Gynaecology (OB-GYN)", "Radiology / Ultrasound", "OR / Day Surgery", "Laboratory & Blood Bank"],
    goal: "Validate early pregnancy loss management for pregnancies under 24 weeks (managed in ED per DPP-OBG-002): gynae consult, ultrasound, choice of management, day-case surgical management, histology and anti-D.",
    content: {
      vignette: "A 33-year-old woman at 9 weeks presents to ED with bleeding. Under 24 weeks, she stays in ED and gynaecology is consulted. Ultrasound shows a missed miscarriage; she chooses surgical management as a day case.",
      patient: { age: 33, pmh: "G3P1+1 at 9 weeks, blood group O Rh negative", allergies: "NKDA", vitals: "BP 118/70 | HR 84 | mild bleeding" },
      objectives: [
        "Policy: <24 weeks kept in ED; gynae consulted in ED.",
        "Assessment: Ultrasound booked and reported; options counselled.",
        "Day Case: Surgical management booked; consent; theatre.",
        "Results & Rh: Histology sent and followed up; anti-D given."
      ],
      steps: [
        "Step 1 – ED: Triage; <24 weeks → ED physician; gynae consult.",
        "Step 2 – Ultrasound: Missed miscarriage confirmed.",
        "Step 3 – Counselling: Management options; choice documented.",
        "Step 4 – Day Surgery: Procedure; recovery; discharge.",
        "Step 5 – Follow-up: Histology result; anti-D; follow-up."
      ],
      debriefTopics: [
        "Was the ED to gynae consult quick and clear?",
        "Who follows up the histology result?",
        "Was anti-D given for the Rh negative patient?"
      ]
    }
  },
  {
    id: "WNB-GYN-ELECTIVE", code: "Gyn-Elective", priority: "wave2",
    title: "Elective Gynae Surgery — Clinic to Day Surgery (Laparoscopic Cystectomy)",
    department: "Gynaecology Outpatient / Operating Room / Day Surgery",
    timing: { setup: 20, execution: 45, debrief: 20 },
    groups: ["Gynaecology Clinic", "Pre-operative Assessment & Anaesthesia", "OR Team", "Day Surgery Nursing", "Patient Services & Billing"],
    goal: "Validate the elective gynaecology surgical pathway from clinic decision through pre-op assessment, day-case laparoscopic surgery, discharge and follow-up.",
    content: {
      vignette: "A 38-year-old woman with a 6 cm benign-appearing ovarian cyst is listed in the gynaecology clinic for laparoscopic cystectomy as a day case.",
      patient: { age: 38, pmh: "Ovarian cyst, otherwise well", allergies: "NKDA", vitals: "Stable; pregnancy test negative on the day" },
      objectives: [
        "Booking: Listing, consent and pre-op assessment in the HIS.",
        "VTE: Gynaecology VTE risk assessment (APX-A) documented at pre-op and on admission; prophylaxis prescribed as scored.",
        "Day of Surgery: Pregnancy test; cefazolin within 60 minutes before incision; WHO checklist and time-out; specimen labelling.",
        "Discharge: Same-day discharge criteria; analgesia; follow-up with histology."
      ],
      steps: [
        "Step 1 – Clinic: Decision and booking.",
        "Step 2 – Pre-op: Assessment and consent.",
        "Step 3 – Surgery: Day-case laparoscopy; specimen sent.",
        "Step 4 – Discharge: Criteria met; follow-up booked."
      ],
      debriefTopics: [
        "Did the clinic booking flow into the day-surgery list smoothly?",
        "Was the specimen labelled and tracked to the result?"
      ]
    }
  },
  {
    id: "WNB-DOWNTIME", code: "WNB-Downtime", priority: "wave2",
    title: "HIS Downtime During Active Labour and NICU Admission",
    department: "Labor & Delivery / NICU / IT / Patient Services",
    timing: { setup: 20, execution: 45, debrief: 25 },
    groups: ["L&D Midwifery", "NICU Nursing", "Patient Services & Registration", "Laboratory & Pharmacy", "IT/Health IT (HIS)"],
    goal: "Validate downtime procedures in Women's & Newborn: paper labour chart and CTG documentation, downtime newborn registration and ID, paper orders for NICU admission, and back-entry once the HIS returns.",
    content: {
      vignette: "The HIS goes down while a woman is in active labour and another baby is being admitted to the NICU. Teams switch to downtime forms, deliver the baby and register the newborn on paper, then back-enter everything when the system is restored.",
      patient: { age: "Mother 27 · two newborns", pmh: "Active labour; preterm NICU admission", allergies: "NKDA", vitals: "Stable" },
      objectives: [
        "Activation: Downtime declared; downtime kits located on L&D and NICU.",
        "Paper Records: Labour chart, delivery record and medication charts on paper.",
        "Newborn ID: Downtime MRNs and ID bands issued without duplication.",
        "Back-entry: Records reconciled in the HIS after recovery; downtime MRNs merged correctly."
      ],
      steps: [
        "Step 1 – Outage: IT declares downtime; units informed.",
        "Step 2 – Kits: Downtime forms and pre-numbered newborn bands used.",
        "Step 3 – Care: Delivery and NICU admission documented on paper; lab/pharmacy by paper requests.",
        "Step 4 – Recovery: HIS restored; back-entry; MRN reconciliation.",
        "Step 5 – Verification: Records audited for completeness."
      ],
      debriefTopics: [
        "Were downtime kits complete on both units?",
        "Were downtime newborn MRNs reconciled without duplicates?",
        "How long did back-entry take and what was missed?"
      ]
    }
  },
  // ── ADDED FROM POLICY REVIEW ───────────────────────────────
  {
    id: "WNB-APH", code: "APH", priority: "core",
    title: "Antepartum Haemorrhage — Placental Abruption → Category 1 Caesarean",
    department: "Emergency Department / OB-GYN Triage / Labor & Delivery / Blood Bank / Operating Room / NICU",
    timing: { setup: 25, execution: 45, debrief: 30 },
    groups: ["ED Triage Nursing", "OB-GYN Physicians", "L&D Midwifery & Nursing", "Anaesthesia", "Blood Bank & Laboratory", "OR Team", "Neonatal Team"],
    goal: "Validate the APH pathway (DPP-OBG-009): direct admission to L&D for bleeding over 24 weeks, no vaginal examination before placenta praevia is excluded, major obstetric haemorrhage standby, fetal assessment by CTG and an emergency caesarean with the neonatal team present.",
    content: {
      vignette: "A 30-year-old woman at 37 weeks arrives with painful vaginal bleeding and a tense, tender uterus. She is admitted straight to L&D. Ultrasound shows a fundal placenta (praevia excluded); the CTG shows recurrent late decelerations. The team proceeds to a Category 1 caesarean for placental abruption.",
      patient: { age: 30, pmh: "G3P2 at 37 weeks, hypertension in pregnancy, placenta fundal on 20-week scan", allergies: "NKDA", vitals: "BP 100/62 | HR 118 | RR 22 | SpO2 98% | visible loss ~400 mL | uterus tender and firm | CTG late decelerations" },
      objectives: [
        "Admission: Bleeding at >24 weeks admitted directly to L&D (not managed in ED or triage).",
        "No VE: No vaginal or speculum examination until ultrasound has excluded placenta praevia.",
        "Resuscitation: Left lateral tilt, high-flow oxygen, two 16G cannulas, bloods (FBC, Kleihauer, coagulation including fibrinogen, cross-match 4 units), warmed crystalloid; blood bank and theatre on standby for the major haemorrhage protocol.",
        "Fetal Assessment: CTG (not ultrasound) used to assess fetal wellbeing; Category 1 caesarean decided and decision-to-delivery time recorded.",
        "Neonatal Team: Senior neonatal physician attends (abruption is a mandatory-attendance condition); baby received and assessed.",
        "Aftercare: Debrief offered to the woman; staff multidisciplinary debrief arranged."
      ],
      steps: [
        "Step 1 – Arrival: Bleeding at 37 weeks → direct to L&D; OB and senior midwife called.",
        "Step 2 – Immediate Care: Tilt, oxygen, IV ×2, bloods, cross-match 4 units; blood bank and theatre alerted.",
        "Step 3 – Placental Site: Bedside ultrasound excludes praevia before any vaginal examination.",
        "Step 4 – Fetal Status: CTG shows late decelerations; consultant decides Category 1 caesarean.",
        "Step 5 – Neonatal Call: Senior neonatal physician and NICU nurse called urgently to theatre.",
        "Step 6 – Delivery: Caesarean; abruption confirmed; baby to the resuscitaire; PPH prevention.",
        "Step 7 – Aftercare: Mother monitored for DIC/PPH; debriefs arranged."
      ],
      debriefTopics: [
        "Did anyone attempt a vaginal examination before the scan?",
        "How long from arrival to decision, and from decision to delivery?",
        "Was the blood bank warned early enough to have products ready?",
        "Placenta praevia with bleeding is listed as stabilise-and-transfer in OP-OBG-001 — would the team have known when to transfer instead?"
      ]
    }
  },
  {
    id: "WNB-INSTRUMENTAL", code: "Instrumental", priority: "core",
    title: "Failed Instrumental Delivery — Trial in Theatre → Caesarean",
    department: "Labor & Delivery / Operating Room / NICU",
    timing: { setup: 25, execution: 45, debrief: 25 },
    groups: ["L&D Midwifery & Nursing", "OB-GYN Physicians", "Anaesthesia", "OR Team", "Neonatal Team"],
    goal: "Validate operative vaginal delivery standards (DPP-OBG-013): consent, choosing a trial in theatre for a high-risk attempt, abandonment rules, immediate recourse to caesarean, neonatal team attendance and post-delivery bladder care.",
    content: {
      vignette: "A 26-year-old primigravida at 40 weeks has been fully dilated for 3 hours with an occipito-posterior position and a suspicious CTG. Because the attempt is at higher risk of failure (OP position, BMI 33), the vacuum is tried in theatre. After three pulls with no descent, it is abandoned and she has a caesarean.",
      patient: { age: 26, pmh: "G1P0 at 40 weeks, BMI 33, epidural in situ", allergies: "NKDA", vitals: "BP 124/80 | HR 96 | Temp 37.4°C | fully dilated, OP, station 0 | CTG suspicious" },
      objectives: [
        "Decision & Consent: Indication documented; verbal consent recorded and written consent for theatre trial, including that caesarean may follow.",
        "Place: Trial of instrumental delivery in theatre for higher-risk features (OP position, BMI >30) with caesarean immediately available.",
        "Conduct: Effective analgesia confirmed; vacuum limited to three pulls / 20 minutes; abandoned when there is no descent; no sequential instrument after failed descent.",
        "Neonatal Team: Senior neonatal physician attends (instrumental delivery is a mandatory-attendance condition); the baby's doctor is told about the failed attempt for surveillance.",
        "Aftercare: Bladder monitoring, VTE assessment, antibiotics considered; debrief with the woman."
      ],
      steps: [
        "Step 1 – Decision: Prolonged second stage with suspicious CTG; consultant agrees trial in theatre.",
        "Step 2 – Consent & Calls: Consent documented; theatre, anaesthesia and neonatal team called.",
        "Step 3 – Theatre: Epidural topped up; time-out; vacuum applied.",
        "Step 4 – Abandonment: Three pulls with no descent → abandoned; pull count and time recorded.",
        "Step 5 – Caesarean: Immediate conversion; baby delivered to the neonatal team.",
        "Step 6 – Aftercare: Bladder care chart; baby flagged for surveillance; documentation."
      ],
      debriefTopics: [
        "Did the team agree in advance how many pulls before abandoning?",
        "How long from abandonment to knife-to-skin?",
        "Was the neonatal team told about the failed vacuum, and did it reach the baby's record?"
      ]
    }
  },
  {
    id: "WNB-VBAC-RUPTURE", code: "VBAC", priority: "wave2",
    title: "VBAC — Suspected Uterine Rupture → Category 1 Caesarean",
    department: "Labor & Delivery / Operating Room / Blood Bank / NICU",
    timing: { setup: 25, execution: 40, debrief: 25 },
    groups: ["L&D Midwifery & Nursing", "OB-GYN Physicians", "Anaesthesia", "OR Team", "Blood Bank", "Neonatal Team"],
    goal: "Validate trial of labour after caesarean (DPP-OBG-008): the TOLAC checklists, continuous CTG, cross-match on admission, recognition of dehiscence signs and a Category 1 caesarean with the paediatric team immediately available.",
    content: {
      vignette: "A 32-year-old woman with one previous caesarean is labouring at 39 weeks under a planned VBAC. At 7 cm she develops constant lower abdominal pain between contractions, fresh bleeding and prolonged fetal bradycardia; the presenting part has risen. Uterine rupture is suspected.",
      patient: { age: 32, pmh: "G2P1, one previous LSCS, planned VBAC, 39 weeks", allergies: "NKDA", vitals: "BP 96/58 | HR 124 | fresh PV bleeding | FHR 70 bpm for 4 minutes" },
      objectives: [
        "Admission: Intrapartum TOLAC checklist (DPP-OBG-008-APX-B) and consent completed; IV 16–18G; CBC, group, coagulation and 2 units cross-matched.",
        "Monitoring: Continuous CTG from the onset of regular contractions; 2-hourly vaginal examinations by the same examiner.",
        "Recognition: Dehiscence signs recognised (pain between contractions, bleeding, abnormal CTG, rising presenting part, maternal tachycardia).",
        "Response: Category 1 caesarean; OR, anaesthesia and paediatric team (consultant/specialist, NICU nurses) immediately available.",
        "Aftercare: Haemorrhage management; neonatal resuscitation; incident review."
      ],
      steps: [
        "Step 1 – Labour: VBAC on continuous CTG; checklist and bloods in place.",
        "Step 2 – Deterioration: Pain, bleeding and bradycardia; midwife calls OB emergency.",
        "Step 3 – Decision: OB confirms suspected rupture; Category 1 called.",
        "Step 4 – Calls: Theatre, anaesthesia, blood bank, neonatal team (scripted urgent call).",
        "Step 5 – Delivery: Caesarean; repair or escalation; baby resuscitated.",
        "Step 6 – Aftercare: ICU/HDU decision; documentation and review."
      ],
      debriefTopics: [
        "Were the cross-matched units actually available when needed?",
        "Were the dehiscence signs recognised, even with an epidural running?",
        "Were all the people DPP-OBG-008 says must be 'immediately available' actually in the building?"
      ]
    }
  },
  {
    id: "WNB-BREECH-PROLAPSE", code: "Breech-Cord", priority: "wave2",
    title: "Undiagnosed Breech in Advanced Labour with Cord Prolapse",
    department: "OB-GYN Triage / Labor & Delivery / Operating Room / NICU",
    timing: { setup: 20, execution: 40, debrief: 25 },
    groups: ["L&D Midwifery & Nursing", "OB-GYN Physicians", "Anaesthesia", "OR Team", "Neonatal Team"],
    goal: "Validate the response to an undiagnosed breech in labour and a cord prolapse (DPP-OBG-007): immediate vaginal examination after membrane rupture, relief of cord compression, Category 1 caesarean, and an assisted breech delivery only if birth is imminent.",
    content: {
      vignette: "A 29-year-old woman at 38 weeks in labour is found to have a breech presentation at 6 cm. Her membranes rupture and the fetal heart drops; vaginal examination finds a cord prolapse. The team relieves cord pressure and moves to theatre.",
      patient: { age: 29, pmh: "G2P1 at 38 weeks, presentation not checked late in pregnancy", allergies: "NKDA", vitals: "BP 120/76 | HR 92 | 6 cm, footling breech | FHR 80 bpm after SROM" },
      objectives: [
        "Recognition: Vaginal examination immediately after membrane rupture; cord prolapse identified and called.",
        "Cord Relief: Presenting part elevated, positioning (knee-chest or exaggerated Sims), bladder filling if delay; the examiner's hand stays in place.",
        "Delivery Decision: Consultant review; Category 1 caesarean (breech is delivered by caesarean per AMH policy unless birth is imminent).",
        "Neonatal Team: Senior neonatal physician attends (breech and abnormal FHR are mandatory-attendance conditions).",
        "Documentation: Times of SROM, prolapse recognition, decision and delivery recorded."
      ],
      steps: [
        "Step 1 – SROM: Membranes rupture; immediate VE finds the cord.",
        "Step 2 – Emergency Call: OB emergency; hand elevates presenting part; position changed.",
        "Step 3 – Decision: Category 1 caesarean; theatre and anaesthesia alerted.",
        "Step 4 – Transfer to OR: Bed moved with cord relief maintained.",
        "Step 5 – Delivery: Caesarean; baby to the neonatal team.",
        "Step 6 – Debrief: Times reviewed; why was the breech missed?"
      ],
      debriefTopics: [
        "Was cord compression relieved continuously during the move to theatre?",
        "How long from prolapse to delivery?",
        "What would the team do if she had been fully dilated with the breech on the perineum?"
      ]
    }
  },
  {
    id: "WNB-TWINS", code: "Twins", priority: "wave2",
    title: "Twin Vaginal Birth in Theatre — Second Twin Delivery",
    department: "Labor & Delivery / Operating Room / NICU / Patient Services",
    timing: { setup: 25, execution: 45, debrief: 25 },
    groups: ["L&D Midwifery & Nursing", "OB-GYN Physicians", "Anaesthesia", "OR Team", "Neonatal Team (two resuscitation teams)", "Patient Services & Registration"],
    goal: "Validate dichorionic twin vaginal birth (DPP-OBG-006): preparation in theatre, two neonatal teams, CTG of both twins, delivery of twin 2 within 45 minutes, correct identification and registration of two newborns.",
    content: {
      vignette: "A 31-year-old woman with dichorionic twins at 37 weeks, twin 1 cephalic, labours and is moved to theatre for the second stage. Twin 1 delivers normally; twin 2 lies transverse with irregular contractions, then is delivered after external version and controlled extraction.",
      patient: { age: 31, pmh: "G2P1, dichorionic diamniotic twins at 37 weeks, twin 1 cephalic", allergies: "NKDA", vitals: "BP 126/78 | HR 90 | both FHRs on CTG" },
      objectives: [
        "Preparation: IV access, group & save and CBC; theatre, anaesthesia and NICU informed; consultant aware.",
        "Theatre Set-up: CTG for both twins, ultrasound, ventouse and two resuscitaires with two neonatal teams available.",
        "Twin 2: Lie checked by ultrasound; oxytocin considered if contractions are absent after 4 minutes; twin 2 delivered within 45 minutes of twin 1.",
        "Identification: Correct 'twin 1' and 'twin 2' ID bands and newborn records, linked to the mother.",
        "Third Stage: Active management with a raised PPH risk anticipated."
      ],
      steps: [
        "Step 1 – Second Stage: Moved to theatre; both twins monitored.",
        "Step 2 – Twin 1: Normal birth; banded 'twin 1'; to neonatal team 1.",
        "Step 3 – Twin 2 Lie: Ultrasound shows transverse; external version.",
        "Step 4 – Twin 2 Delivery: Controlled extraction within the time limit; to neonatal team 2.",
        "Step 5 – Registration: Two newborn records created and labelled correctly.",
        "Step 6 – Third Stage: PPH prevention; observations."
      ],
      debriefTopics: [
        "Were there really two full resuscitation teams in theatre?",
        "Could the HIS register two newborns quickly without mixing them up?",
        "Who kept the time between twin 1 and twin 2?"
      ]
    }
  },
  {
    id: "WNB-DIABETES-LABOUR", code: "GDM-Labour", priority: "wave2",
    title: "Diabetic Mother in Labour → Neonatal Hypoglycaemia Screening",
    department: "Labor & Delivery / Pharmacy / Postnatal Ward / NICU",
    timing: { setup: 20, execution: 45, debrief: 25 },
    groups: ["L&D Midwifery & Nursing", "OB-GYN Physicians", "Endocrinology / Internal Medicine", "Pharmacy", "Postnatal Ward Nursing", "Neonatal Team"],
    goal: "Validate intrapartum glucose management for a diabetic mother (DPP-OBG-015) and the handover to neonatal hypoglycaemia screening of her baby (DPP-NSY-007).",
    content: {
      vignette: "A 34-year-old woman with gestational diabetes on metformin is induced at 38 weeks. In labour her glucose rises above target and an insulin infusion is started. Her baby is born well and needs glucose screening from the first hour on the postnatal ward.",
      patient: { age: 34, pmh: "G3P2 at 38 weeks, gestational diabetes on metformin, EFW 3.9 kg", allergies: "NKDA", vitals: "Maternal capillary glucose 9.2 mmol/L (166 mg/dL) in established labour" },
      objectives: [
        "Intrapartum Glucose: Hourly capillary glucose once labour is established; two IV lines; 5% glucose infusion and insulin infusion started per protocol when above target; high-alert insulin double-checked.",
        "Fetal Monitoring: Continuous CTG; neonatal/paediatric team informed of the delivery.",
        "Postpartum Mother: Insulin/metformin stopped after delivery; glucose checked; 6-week OGTT arranged.",
        "Newborn Screening: Baby fed within 1 hour; first glucose by 1 hour and hourly for 4 hours, then 6-hourly; thresholds in mg/dL with an escalation plan.",
        "Handover: Maternal diabetes status visible on the baby's record and in the postnatal handover."
      ],
      steps: [
        "Step 1 – Labour: Glucose monitoring chart started; IV lines placed.",
        "Step 2 – Insulin: Glucose above target; insulin and glucose infusions started; pharmacy verifies.",
        "Step 3 – Delivery: Neonatal team informed; baby born well.",
        "Step 4 – Mother Post-delivery: Infusions stopped; glucose checks.",
        "Step 5 – Baby: Early feed; 1-hour glucose; screening schedule on the baby's chart.",
        "Step 6 – Postnatal Ward: Handover includes the screening schedule and thresholds."
      ],
      debriefTopics: [
        "Mixed units (mmol/L for mothers, mg/dL for babies): did it cause any confusion?",
        "Did the baby's glucose schedule follow the baby to the postnatal ward?",
        "Was the insulin infusion managed as a high-alert medication?"
      ]
    }
  },
  {
    id: "WNB-HIGH-SPINAL", code: "High-Block", priority: "wave2",
    title: "High / Total Spinal after Epidural Top-up for Caesarean",
    department: "Labor & Delivery / Operating Room / Anaesthesia / ICU",
    timing: { setup: 20, execution: 35, debrief: 25 },
    groups: ["Anaesthesia", "L&D Midwifery & Nursing", "OB-GYN Physicians", "OR Team", "Neonatal Team", "ICU"],
    goal: "Validate the regional anaesthesia safety standards (DPP-OBG-003): resuscitation equipment at the bedside, monitoring during top-up, recognition of a high block, airway management, and a separate person responsible for the newborn.",
    content: {
      vignette: "A labouring woman with an epidural is topped up for an urgent caesarean. Within minutes she reports arm weakness and difficulty breathing, then becomes hypotensive and unresponsive. The anaesthetist manages a high block while the obstetric team proceeds.",
      patient: { age: 28, pmh: "G1P0 at 39 weeks, labour epidural for 6 hours", allergies: "NKDA", vitals: "BP 70/40 | HR 50 | SpO2 88% | weak hand grip, then unresponsive" },
      objectives: [
        "Readiness: Oxygen, suction, airway and intubation equipment, positive-pressure ventilation and resuscitation drugs immediately available where the block is given.",
        "Monitoring: Continuous pulse oximetry and BP every 3–5 minutes during the top-up.",
        "Recognition & Airway: High block recognised; left uterine displacement; airway secured; vasopressors given.",
        "Roles: Qualified person other than the anaesthetist responsible for the newborn; anaesthetist named for the mother until stable.",
        "Escalation: ICU/HDU decision; documentation and incident report."
      ],
      steps: [
        "Step 1 – Top-up: Drug given in theatre with monitoring.",
        "Step 2 – Symptoms: Arm weakness and dyspnoea reported.",
        "Step 3 – Collapse: Hypotension, bradycardia, desaturation; help called.",
        "Step 4 – Management: Intubation, ventilation, vasopressors, tilt.",
        "Step 5 – Delivery: Caesarean proceeds; neonatal team receives the baby.",
        "Step 6 – Aftercare: Ventilated in recovery/ICU; family informed."
      ],
      debriefTopics: [
        "Was the airway trolley at the bedside or did someone have to fetch it?",
        "Who was looking after the baby while the anaesthetist managed the mother?",
        "Is there a second anaesthesia provider who can come at night?"
      ]
    }
  },
  {
    id: "WNB-NICU-SURFACTANT", code: "NICU-RDS", priority: "wave2",
    title: "Late-Preterm RDS — CPAP Failure → Surfactant via ETT",
    department: "NICU / Respiratory Therapy / Pharmacy / Laboratory",
    timing: { setup: 20, execution: 40, debrief: 25 },
    groups: ["NICU Physicians & Nursing", "Respiratory Therapy", "Pharmacy", "Laboratory (blood gas)", "Radiology"],
    goal: "Validate surfactant administration (DPP-NSY-019) and critical-neonate monitoring (DPP-NSY-005): indication, vial preparation, intubation and aliquot delivery, post-dose monitoring, blood gas timing and the repeat-dose decision.",
    content: {
      vignette: "A 33-week baby on CPAP needs increasing oxygen (FiO2 0.45) at 4 hours old with a chest X-ray showing RDS. The neonatologist decides to intubate and give surfactant.",
      patient: { age: "Newborn, 4 hours (33 weeks)", pmh: "Preterm, RDS on CPAP 7 cmH2O", allergies: "—", vitals: "FiO2 0.45 | SpO2 88% | RR 78 | grunting | weight 2.0 kg" },
      objectives: [
        "Indication: RDS with rising oxygen need recognised; surfactant given as early as possible within the first 1–2 hours of the decision.",
        "Preparation: Vial warmed (about 20 minutes at room temperature, not shaken); weight-based dose prescribed and double-checked.",
        "Administration: ETT position confirmed; aliquots given with breaths between; reflux and desaturation watched; no routine suction for about 1 hour.",
        "Monitoring: Continuous cardiorespiratory monitoring; SpO2 target 90–95%; blood gas 30–60 minutes after the dose; ventilator weaned as compliance improves.",
        "Repeat Dose: Criteria (FiO2 >0.3 and MAP >7 cmH2O) reviewed at 4–6 hours."
      ],
      steps: [
        "Step 1 – Deterioration: Oxygen need rising; X-ray confirms RDS.",
        "Step 2 – Decision: Neonatologist orders surfactant; pharmacy issues the vial.",
        "Step 3 – Intubation: Premedication; ETT placed and position confirmed.",
        "Step 4 – Dose: Aliquots given by RT/physician; baby observed.",
        "Step 5 – Post-dose: Blood gas at 30–60 minutes; ventilator weaned.",
        "Step 6 – Review: Repeat-dose decision at 4–6 hours documented."
      ],
      debriefTopics: [
        "Was the vial warmed and handled correctly under time pressure?",
        "Was the post-dose blood gas done on time?",
        "Did anyone suction the tube too early?"
      ]
    }
  },
  {
    id: "WNB-NICU-EXTRAVASATION", code: "NICU-PIVIE", priority: "wave2",
    title: "Neonatal IV Extravasation — Recognition, Grading & Escalation",
    department: "NICU / Pharmacy / Plastic Surgery / Patient Safety",
    timing: { setup: 15, execution: 30, debrief: 20 },
    groups: ["NICU Nursing & Physicians", "Pharmacy", "Plastic Surgery (on call)", "Patient Safety & Quality"],
    goal: "Validate the neonatal extravasation pathway (DPP-NSY-004): hourly site checks, stopping the infusion, grading, treatment within the time limits, plastic surgery review for major grades and incident reporting within the shift.",
    content: {
      vignette: "During the hourly check, a nurse finds the hand of a baby receiving 12.5% dextrose through a peripheral cannula swollen, pale and cool, with blanching extending past the wrist.",
      patient: { age: "Newborn, 3 days (34 weeks)", pmh: "Preterm on peripheral 12.5% dextrose", allergies: "—", vitals: "Stable | swollen, blanched hand and forearm" },
      objectives: [
        "Recognition: Hourly site checks documented; infiltration recognised early.",
        "First Actions: Infusion stopped; aspiration through the cannula attempted before removal; limb elevated; photographs taken.",
        "Grading & Treatment: Extravasation graded; physician informed; treatment (e.g. hyaluronidase / saline washout) within the time limit.",
        "Escalation: Major grade reviewed by neonatal staff and plastic surgery within 24 hours.",
        "Reporting: OVR completed within the shift; parents informed."
      ],
      steps: [
        "Step 1 – Check: Hourly check finds the swelling.",
        "Step 2 – Stop: Infusion stopped; aspiration; cannula removed; limb elevated.",
        "Step 3 – Grade: Physician grades the injury; photos taken.",
        "Step 4 – Treat: Treatment ordered and given; new access planned (central if dextrose >12.5%).",
        "Step 5 – Escalate & Report: Plastics consulted; OVR; parents informed."
      ],
      debriefTopics: [
        "Were hourly site checks really happening and documented?",
        "Was the hyaluronidase/washout kit available on the unit?",
        "Why was 12.5% dextrose running peripherally, and who checks the concentration limit?"
      ]
    }
  }

];

SCENARIOS.push(...WNB_SCENARIOS);

// Align two existing obstetric scenarios with the integrated service and the
// OB-GYN Triage Policy (severe pre-eclampsia = abnormal MEOWS → policy
// exclusion, stays in ED; emergency caesarean now admits to the AMH NICU).
(function alignExistingObstetricScenarios() {
  const edld = SCENARIOS.find(s => s.id === "ED-TO-LD");
  if (edld) {
    edld.priority = "core";
    edld.goal = "Validate the OB-GYN Triage Policy exclusion pathway for an unstable obstetric patient: abnormal MEOWS keeps her in ED under the ED physician, OB-GYN is consulted in ED, she is stabilised, then transferred to Labour & Delivery with HIS record continuity.";
    edld.content.objectives = [
      "Policy Exclusion: ED triage applies MEOWS (SBP 100–140, HR 60–100, RR 12–20, Temp 36–37.5, SpO2 ≥95); abnormal MEOWS → remains in ED under the ED physician (Appendix A decision: Remain in ED).",
      "OB Consult in ED: OB-GYN consulted and attends ED; obstetric emergency flag set in the HIS encounter.",
      "Medication: IV antihypertensive and magnesium sulphate ordered, verified and given in ED.",
      "Fetal Monitoring: Fetal heart rate/CTG documented before transfer.",
      "Transfer: OB accepts after stabilisation; transfer to L&D (not triage) with handover and transfer time recorded."
    ];
    edld.content.steps = [
      "Step 1 – Triage: Pregnancy ≥24 weeks; MEOWS abnormal (SBP 168) → exclusion; patient stays in ED.",
      "Step 2 – ED Physician: Assessment; severe pre-eclampsia suspected; obstetric emergency flag in HIS.",
      "Step 3 – OB Consult: OB-GYN attends ED; joint plan documented.",
      "Step 4 – Stabilisation: Antihypertensive and MgSO4 started; pharmacist verification.",
      "Step 5 – Fetal Assessment: CTG in ED; fetal heart documented.",
      "Step 6 – Transfer: OB accepts; transfer with nurse escort and continuous monitoring.",
      "Step 7 – L&D Handover: L&D encounter opened; ED handover and transfer time documented."
    ];
    edld.content.debriefTopics = [
      "Was the MEOWS exclusion applied, and was the patient kept in ED rather than fast-tracked?",
      "How long from triage to OB attendance in ED?",
      "Was MgSO4 ordered, verified and started before transfer?",
      "Was the handover to L&D complete, with transfer time recorded?"
    ];
  }
  const ldor = SCENARIOS.find(s => s.id === "LD-TO-OR");
  if (ldor) {
    ldor.priority = "core";
    ldor.department = "Labor & Delivery / Operating Room / NICU";
    ldor.groups = ["OB/GYN Physicians", "L&D Nursing", "OR Nursing & Anesthesia", "NICU Team (AMH)", "Patient Services", "IT/Health IT (Siratech)"];
    ldor.content.objectives = ldor.content.objectives.map(o => o.startsWith("Neonatal Alert")
      ? "Neonatal Alert: NICU nurse-to-nurse and physician-to-physician notification as soon as the emergency CS is decided, using the scripted urgent call (DPP-NSY-026); senior neonatal physician present in theatre; resuscitaire and NICU bed prepared." : o);
    ldor.content.objectives.push("Fetal Distress: CTG reviewed at the required interval (every 15 minutes in the first stage, every 5 minutes in the second for a complicated labour); maternal oxygen only if she is hypoxic (DPP-OBG-016).");
    ldor.content.debriefTopics = (ldor.content.debriefTopics || []).concat(["Was the neonatal team called with the scripted call, and did they arrive before delivery?", "Was oxygen given to a non-hypoxic mother out of habit?"]);
    ldor.content.steps = ldor.content.steps.map(s => s.startsWith("Step 7")
      ? "Step 7 – Post-op: Mother to recovery; newborn registered and banded in theatre, admitted to the AMH NICU if required; all HIS entries completed." : s);
  }
})();

// Service mapping and policy references (OB/GYN and NICU policy review).
// services drives service-set suggestions and the overlap tag;
// policies lists the AMH documents each scenario was checked against.
const WNB_POLICY_MAP = {
  "ED-TO-LD":               { services: ["obgyn"],         policies: ["OB-GYN Triage Policy", "DPP-OBG-002", "SOS-OBG-001"] },
  "LD-TO-OR":               { services: ["obgyn", "nicu"], policies: ["DPP-OBG-016", "DPP-NSY-024", "DPP-NSY-026", "DPP-OBG-003"] },
  "WNB-ED-OB-TRIAGE":       { services: ["obgyn"],         policies: ["OB-GYN Triage Policy", "DPP-OBG-002", "DPP-OBG-014", "DPP-NSY-026"] },
  "WNB-NVD-NEWBORN":        { services: ["obgyn", "nicu"], policies: ["DPP-OBG-014", "DPP-NSY-012", "DPP-NSY-011"] },
  "WNB-ELECTIVE-CS":        { services: ["obgyn", "nicu"], policies: ["DPP-NSY-024", "DPP-NSY-026", "APP-OBG-001", "DPP-OBG-003"] },
  "WNB-PPH-MTP":            { services: ["obgyn"],         policies: ["DPP-OBG-010", "DPP-OBG-012", "SOS-OBG-001"] },
  "WNB-ECLAMPSIA":          { services: ["obgyn"],         policies: ["SOS-OBG-001", "OP-OBG-001"] },
  "WNB-SHOULDER-NICU":      { services: ["obgyn", "nicu"], policies: ["DPP-OBG-011", "DPP-NSY-026", "DPP-NSY-018"] },
  "WNB-MATERNAL-ARREST":    { services: ["obgyn", "nicu"], policies: ["DPP-NSY-026"] },
  "WNB-PP-SEPSIS":          { services: ["obgyn"],         policies: ["DPP-OBG-014", "APP-OBG-001"] },
  "WNB-INFANT-SECURITY":    { services: ["obgyn", "nicu"], policies: ["DPP-NSY-012"] },
  "WNB-MB-DISCHARGE":       { services: ["obgyn", "nicu"], policies: ["DPP-NSY-011", "DPP-NSY-022", "DPP-NSY-023", "DPP-OBG-014", "APP-OBG-001"] },
  "WNB-ECTOPIC":            { services: ["obgyn"],         policies: ["DPP-OBG-002", "OP-OBG-001"] },
  "WNB-PRETERM-NICU":       { services: ["obgyn", "nicu"], policies: ["DPP-OBG-005", "DPP-NSY-024", "DPP-NSY-026", "SOS-OBG-001"] },
  "WNB-POSTNATAL-NICU":     { services: ["obgyn", "nicu"], policies: ["DPP-NSY-007", "DPP-NSY-011"] },
  "WNB-NICU-CODE":          { services: ["nicu"],          policies: ["DPP-NSY-005", "DPP-NSY-002"] },
  "WNB-PRECIP-ED":          { services: ["obgyn", "nicu"], policies: ["OB-GYN Triage Policy", "DPP-NSY-026", "DPP-NSY-012"] },
  "WNB-TRAUMA-PREG":        { services: ["obgyn"],         policies: ["OB-GYN Triage Policy", "DPP-OBG-009"] },
  "WNB-IOL":                { services: ["obgyn"],         policies: ["DPP-OBG-008", "DPP-NSY-026"] },
  "WNB-NICU-KFSHRC":        { services: ["nicu"],          policies: ["DPP-NSY-018", "DPP-NSY-020"] },
  "WNB-EOS":                { services: ["nicu"],          policies: ["DPP-NSY-014", "DPP-NSY-026"] },
  "WNB-EBM":                { services: ["nicu"],          policies: [] },
  "WNB-NICU-RAD":           { services: ["nicu"],          policies: ["DPP-NSY-015", "DPP-NSY-016"] },
  "WNB-STILLBIRTH":         { services: ["obgyn"],         policies: [] },
  "WNB-EPL":                { services: ["obgyn"],         policies: ["DPP-OBG-002"] },
  "WNB-GYN-ELECTIVE":       { services: ["obgyn"],         policies: ["APP-OBG-001", "DPP-OBG-012"] },
  "WNB-DOWNTIME":           { services: ["obgyn", "nicu"], policies: [] },
  "WNB-APH":                { services: ["obgyn", "nicu"], policies: ["DPP-OBG-009", "DPP-NSY-026", "OP-OBG-001"] },
  "WNB-INSTRUMENTAL":       { services: ["obgyn", "nicu"], policies: ["DPP-OBG-013", "DPP-NSY-026"] },
  "WNB-VBAC-RUPTURE":       { services: ["obgyn", "nicu"], policies: ["DPP-OBG-008", "DPP-NSY-026"] },
  "WNB-BREECH-PROLAPSE":    { services: ["obgyn", "nicu"], policies: ["DPP-OBG-007", "DPP-NSY-026"] },
  "WNB-TWINS":              { services: ["obgyn", "nicu"], policies: ["DPP-OBG-006", "DPP-NSY-026", "SOS-OBG-001"] },
  "WNB-DIABETES-LABOUR":    { services: ["obgyn", "nicu"], policies: ["DPP-OBG-015", "DPP-NSY-007"] },
  "WNB-HIGH-SPINAL":        { services: ["obgyn"],         policies: ["DPP-OBG-003"] },
  "WNB-NICU-SURFACTANT":    { services: ["nicu"],          policies: ["DPP-NSY-019", "DPP-NSY-005"] },
  "WNB-NICU-EXTRAVASATION": { services: ["nicu"],          policies: ["DPP-NSY-004"] }
};
SCENARIOS.forEach(sc => {
  const m = WNB_POLICY_MAP[sc.id];
  if (m) { sc.services = m.services; sc.policies = m.policies; }
});
