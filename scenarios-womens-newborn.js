// ============================================================
//  SimTrack — Women's & Newborn scenario pack
//  OB/GYN, Labour & Delivery and NICU, commissioned together.
//  Front door follows the OB-GYN Triage Policy (ED → OB-GYN triage):
//  ED nursing triage, MEOWS (SBP 100–140, HR 60–100, RR 12–20,
//  Temp 36–37.5, SpO2 ≥95), inclusion/exclusion checklist, OB acceptance,
//  transfer with handover.
//  priority: "core" = run before go-live · "wave2" = early operation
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
        "Policy Pathway: ED triage nurse confirms pregnancy ≥20 weeks, applies MEOWS and completes the Appendix A checklist (inclusion ALL, exclusion NONE).",
        "OB Acceptance: OB team informed and acceptance documented with time before the patient leaves ED.",
        "Handover & Transfer: Structured handover to OB-GYN triage; transfer time recorded (policy documentation: checklist, MEOWS, OB acceptance, transfer time).",
        "OB Triage: CTG started, maternal and fetal assessment documented in the HIS; decision to admit.",
        "Admission: ED encounter converted to an L&D inpatient encounter; maternity eligibility/insurance verified; labour room allocated and labour chart (partogram) opened in the HIS."
      ],
      steps: [
        "Step 1 – ED Arrival & Triage: Registration; nursing triage confirms pregnancy and gestation (≥20 weeks).",
        "Step 2 – MEOWS: Vital signs entered; MEOWS normal on all parameters.",
        "Step 3 – Criteria: Appendix A checklist completed — obstetric complaint (uterine contractions), stable and alert, no exclusion.",
        "Step 4 – Contact OB: OB-GYN on call contacted; acceptance documented with name and time.",
        "Step 5 – Transfer: Patient transferred to OB-GYN triage with handover; transfer time recorded.",
        "Step 6 – OB Triage Assessment: CTG applied; OB examination (cervix 5 cm); decision to admit documented.",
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
        "Identification: Matching ID bands applied to mother and baby before they are separated by any distance; band check on transfer.",
        "Newborn Care Orders: Vitamin K, Hepatitis B vaccine (and BCG per schedule), eye care, newborn screening and hearing screen ordered and documented on the baby's own record.",
        "Rh Negative Pathway: Cord blood sent for group and DAT; anti-D ordered, issued by blood bank and given within the required time.",
        "Notifications: Birth notification completed; mother and baby transferred to the postnatal ward together with handover."
      ],
      steps: [
        "Step 1 – Second Stage: Delivery documented in real time; time of birth agreed and recorded.",
        "Step 2 – Immediate Newborn Care: Skin-to-skin, Apgar scores, weight; neonatal assessment documented.",
        "Step 3 – Registration: Patient Services creates the newborn MRN/encounter; mother-baby link confirmed in the HIS.",
        "Step 4 – Identification: ID bands printed and applied to both; two-person check.",
        "Step 5 – Orders: Newborn medications and screening ordered on the newborn record; administration documented.",
        "Step 6 – Rh Pathway: Cord blood labelled to the baby, sent to lab; anti-D requested for the mother.",
        "Step 7 – Transfer: Mother-baby pair handed over to the postnatal ward; birth notification submitted."
      ],
      debriefTopics: [
        "How long did it take to create the newborn record, and could orders be placed before it existed?",
        "Were any newborn orders or specimens placed on the mother's record by mistake?",
        "Were ID bands applied before separation, and did they match on transfer?",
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
        "Theatre: Spinal anaesthesia, WHO surgical safety checklist, VTE and antibiotic prophylaxis documented.",
        "Newborn at Delivery: Neonatal team present as per policy; newborn registration and ID bands completed in theatre.",
        "Transfer: Mother via recovery and baby (skin-to-skin where possible) transferred to the postnatal ward with handover."
      ],
      steps: [
        "Step 1 – Clinic: OB decision and booking in the HIS; theatre list slot confirmed.",
        "Step 2 – Pre-op Assessment: Anaesthesia review, bloods, group and screen; consent completed.",
        "Step 3 – Admission: Patient admitted on the morning of surgery; pre-op checklist completed.",
        "Step 4 – Theatre: Sign-in, time-out, sign-out; spinal; prophylactic antibiotic (non-penicillin).",
        "Step 5 – Delivery: Baby delivered; neonatal assessment; newborn registered and banded in theatre.",
        "Step 6 – Recovery: Mother recovered in PACU; baby with mother or in the newborn area.",
        "Step 7 – Postnatal Ward: Mother-baby pair transferred and handed over; post-op orders active."
      ],
      debriefTopics: [
        "Did the booking from clinic reach the theatre list and pre-op assessment without manual chasing?",
        "Was the penicillin allergy visible at every step and the right antibiotic given?",
        "Was the newborn registered and banded before leaving theatre?",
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
        "Recognition: PPH recognised early with measured (weighed) blood loss and MEOWS escalation.",
        "Team Call: Obstetric emergency team called; roles assigned (leader, uterine massage, IV access, drugs, scribe).",
        "Drugs: Uterotonics (oxytocin, ergometrine/carboprost as appropriate) and tranexamic acid given and documented with times.",
        "MTP: Massive transfusion protocol activated; blood bank issues emergency O-negative then group-specific products; sample labelling correct.",
        "Escalation: Transfer to theatre and then ICU with handover; blood product traceability completed."
      ],
      steps: [
        "Step 1 – Recognition: Midwife notes heavy bleeding; blood loss measured; MEOWS escalates.",
        "Step 2 – Emergency Call: Obstetric emergency team arrives; fundal massage; two large-bore cannulas; bloods (crossmatch, FBC, coag, fibrinogen).",
        "Step 3 – First-line Drugs: Uterotonics and tranexamic acid given; times recorded by scribe.",
        "Step 4 – MTP Activation: Call to blood bank; MTP pack 1 issued and collected by porter; products checked and transfused.",
        "Step 5 – Theatre: Decision for examination under anaesthesia/balloon tamponade; transfer to OR.",
        "Step 6 – ICU: Post-operative transfer to ICU; MTP stood down with blood bank; documentation and traceability completed."
      ],
      debriefTopics: [
        "How long from the MTP call to the first product at the bedside?",
        "Was blood loss measured rather than estimated?",
        "Were sample labelling and the bedside blood check maintained under pressure?",
        "Was the MTP formally stood down, and were unused products returned in time?"
      ]
    }
  },
  {
    id: "WNB-ECLAMPSIA", code: "Eclampsia", priority: "core",
    title: "Eclampsia on the Antenatal Ward",
    department: "Antenatal Ward / Labor & Delivery / Obstetrics",
    timing: { setup: 20, execution: 40, debrief: 25 },
    groups: ["Antenatal Ward Nursing", "OB-GYN Physicians", "Anaesthesia", "L&D Team", "Pharmacy", "Neonatal Team"],
    goal: "Validate the response to an eclamptic seizure: obstetric emergency call, seizure management, magnesium sulphate loading and maintenance, blood pressure control, and transfer to L&D for delivery planning.",
    content: {
      vignette: "A 24-year-old primigravida at 35 weeks, admitted with pre-eclampsia, complains of severe headache and then has a generalised tonic-clonic seizure on the antenatal ward. The nurse calls for help and the obstetric emergency team responds.",
      patient: { age: 24, pmh: "G1P0 at 35 weeks, pre-eclampsia on oral antihypertensive", allergies: "NKDA", vitals: "Post-ictal | BP 176/114 | HR 110 | SpO2 92% RA | FHR 110 bpm during seizure" },
      objectives: [
        "Immediate Care: Help called, left lateral position, airway and oxygen; seizure time recorded.",
        "Eclampsia Box: Eclampsia kit available on the ward and complete.",
        "Magnesium: Loading dose (4 g IV) and maintenance infusion prescribed and given per protocol; independent double-check; calcium gluconate available.",
        "BP Control: Severe hypertension treated within the protocol time frame; observations and reflexes monitored.",
        "Transfer: Fetal assessment and transfer to L&D for stabilisation and delivery planning; neonatal team informed."
      ],
      steps: [
        "Step 1 – Seizure: Nurse calls the obstetric emergency; patient protected and positioned.",
        "Step 2 – Response: Team arrives; airway, oxygen, IV access; seizure stops.",
        "Step 3 – Magnesium: Loading dose drawn up from the eclampsia box; infusion started on a pump; double-check documented.",
        "Step 4 – Antihypertensive: IV antihypertensive given; BP repeated every 15 min.",
        "Step 5 – Monitoring: Magnesium monitoring chart (reflexes, RR, urine output) started.",
        "Step 6 – Transfer: Moved to L&D; CTG; OB and anaesthesia plan delivery; neonatal team alerted."
      ],
      debriefTopics: [
        "Was the eclampsia box on the ward, sealed and complete?",
        "How long from seizure to magnesium loading dose?",
        "Was the magnesium order and pump programming clear in the HIS?",
        "Were roles clear on a ward that does not routinely manage emergencies?"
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
      patient: { age: 35, pmh: "G2P1 at 40 weeks, gestational diabetes on insulin, estimated fetal weight 4.3 kg", allergies: "NKDA", vitals: "Newborn: apnoeic, HR 80, floppy, pale · Apgar 2 at 1 min" },
      objectives: [
        "Obstetric Response: Shoulder dystocia called; time of head delivery recorded; manoeuvres performed and documented.",
        "Neonatal Call: Neonatal resuscitation team called early and arrives promptly.",
        "Resuscitation: Resuscitaire checked and ready; NRP-led ventilation and reassessment; times and Apgar scores recorded.",
        "NICU Admission: Baby registered and banded, then admitted to the NICU with handover; NICU admission orders active.",
        "Family & Records: Mother informed; mother-baby link maintained; debrief and incident reporting completed."
      ],
      steps: [
        "Step 1 – Recognition: Turtle sign; help called; head-to-body interval timing started.",
        "Step 2 – Manoeuvres: McRoberts, suprapubic pressure and further manoeuvres; delivery.",
        "Step 3 – Neonatal Team: Team arrives; baby to resuscitaire; NRP initiated with ventilation breaths.",
        "Step 4 – Response: Heart rate rises over 100 with ventilation; baby starts breathing.",
        "Step 5 – Registration: Newborn MRN created and ID bands applied before leaving L&D.",
        "Step 6 – NICU: Transfer in transport incubator; NICU admission and handover; parents updated."
      ],
      debriefTopics: [
        "How long between the call for help and the neonatal team arriving?",
        "Was the resuscitaire checked and fully stocked?",
        "Was the head-to-body interval recorded accurately?",
        "Could NICU admission orders be placed before the newborn record existed?"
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
        "ICU Admission: ICU consult, bed request and transfer with handover.",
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
        "Search: Staff follow assigned search zones; band alarm/tag system checked.",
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
        "Newborn Checks: Hearing screen, CCHD pulse oximetry, metabolic screen and jaundice assessment completed or arranged.",
        "Vaccination & Documents: Vaccination record and birth notification/certificate handed over.",
        "Follow-up: Postnatal and well-baby/jaundice follow-up appointments booked in the HIS.",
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
    goal: "Validate the ED pathway for early pregnancy (<20 weeks, excluded from OB-GYN triage transfer per policy): ED physician assessment, gynae consult in ED, haemorrhagic shock management and emergency surgery.",
    content: {
      vignette: "A 26-year-old woman, 7 weeks since her last period, collapses at home with abdominal pain. In ED she is pale and hypotensive with a positive pregnancy test. Under 20 weeks, she stays in ED under the ED physician, who consults OB-GYN. Bedside ultrasound shows free fluid; she goes to theatre for a ruptured ectopic pregnancy.",
      patient: { age: 26, pmh: "G2P0+1, previous pelvic infection, blood group A Rh negative", allergies: "NKDA", vitals: "BP 82/48 | HR 128 | RR 24 | SpO2 97% | urine hCG positive" },
      objectives: [
        "Policy Exclusion: Pregnancy <20 weeks correctly kept in ED under the ED physician; OB-GYN consulted in ED.",
        "Resuscitation: Two large-bore cannulas, crossmatch, fluids/blood; MTP considered.",
        "Diagnosis: Quantitative hCG and bedside ultrasound without delaying surgery.",
        "Theatre: Emergency consent, OR activation, anaesthesia; decision-to-theatre time recorded.",
        "Rh Negative: Anti-D requirement identified and actioned post-operatively."
      ],
      steps: [
        "Step 1 – Triage: Pregnancy confirmed; gestation <20 weeks → stays in ED (policy exclusion).",
        "Step 2 – ED Physician: Shock recognised; resuscitation; bloods and crossmatch.",
        "Step 3 – Consult: OB-GYN consulted in ED; bedside ultrasound; decision for surgery.",
        "Step 4 – OR Activation: Emergency case booked; consent; transfer to OR.",
        "Step 5 – Surgery: Laparoscopy/laparotomy; blood products as needed.",
        "Step 6 – Post-op: Ward admission; anti-D given; histopathology sent."
      ],
      debriefTopics: [
        "Was the <20 weeks exclusion applied correctly at triage?",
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
    goal: "Validate the preterm birth pathway: OB-GYN triage acceptance, antenatal steroids and magnesium for neuroprotection, NICU consultation before birth, preterm resuscitation and NICU admission within the AMH NICU's scope of care.",
    content: {
      vignette: "A 28-year-old woman at 30 weeks comes to the ED with regular contractions. MEOWS is normal and she meets the triage criteria; OB accepts and she is transferred to OB-GYN triage. She is in established preterm labour. Steroids and magnesium are given, the NICU team counsels the parents, and the baby is born 3 hours later and admitted to the NICU.",
      patient: { age: 28, pmh: "G1P0 at 30 weeks, GBS unknown", allergies: "NKDA", vitals: "Mother: MEOWS normal, contractions 4 in 10 min, cervix 4 cm · Newborn: 1.4 kg, weak respiratory effort" },
      objectives: [
        "Front Door: ED triage checklist and OB acceptance per policy; transfer to OB-GYN triage.",
        "Antenatal Care: Corticosteroids, magnesium sulphate for neuroprotection and GBS prophylaxis given with times documented.",
        "NICU Consult: NICU team informed early; antenatal counselling documented; NICU bed and staff confirmed.",
        "Preterm Resuscitation: Delayed cord clamping where possible, thermal care (plastic wrap, warmed room), CPAP/surfactant readiness.",
        "Admission: Newborn registered and admitted to the NICU; mother's and baby's records linked; escalation to KFSHRC considered only if beyond AMH NICU scope."
      ],
      steps: [
        "Step 1 – ED Triage: Checklist complete; OB accepts; transfer to OB-GYN triage.",
        "Step 2 – OB Assessment: Preterm labour confirmed; admitted to L&D.",
        "Step 3 – Medications: Steroids, magnesium and antibiotics ordered and given.",
        "Step 4 – NICU Consult: Neonatologist counsels parents; NICU prepares the admission space.",
        "Step 5 – Delivery: NICU team attends; preterm stabilisation at the resuscitaire.",
        "Step 6 – NICU Admission: Transport incubator to NICU; admission orders; parents updated."
      ],
      debriefTopics: [
        "Did the NICU know about the delivery early enough to prepare?",
        "Were steroids and magnesium given in time, and is the timing visible in the record?",
        "Was the baby kept warm at birth and on transfer?",
        "Are the AMH NICU admission criteria and the KFSHRC escalation threshold clear to the team?"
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
      vignette: "At 6 hours old, the baby of a mother with diabetes is jittery and feeding poorly. The bedside glucose is 1.8 mmol/L and the baby has grunting respirations. The nurse escalates to the neonatal team, who admit the baby to the NICU.",
      patient: { age: "Newborn, 6 hours", pmh: "Term, infant of a diabetic mother, birth weight 4.1 kg", allergies: "—", vitals: "Glucose 1.8 mmol/L | RR 72 with grunting | SpO2 92% | Temp 36.4°C" },
      objectives: [
        "Recognition: Newborn observation chart/early warning triggers escalation; glucose monitoring per protocol.",
        "Escalation: Neonatal team reviews promptly; decision to admit documented.",
        "Treatment: Hypoglycaemia treated per protocol (buccal gel/IV dextrose) with documented times.",
        "Transfer: Baby moved from the mother's room to the NICU with band check and handover; NICU encounter opened.",
        "Mother: Mother informed, accompanies or visits; feeding/expressing plan agreed."
      ],
      steps: [
        "Step 1 – Concern: Nurse notes jitteriness and poor feeding; checks glucose.",
        "Step 2 – Escalation: Neonatal team called; assessment documented.",
        "Step 3 – Initial Treatment: Glucose gel/feeds; repeat glucose remains low; respiratory distress.",
        "Step 4 – Admission Decision: NICU admission; IV access and dextrose infusion.",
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
        "Equipment: Neonatal resuscitation equipment, UVC kit and drug chart available.",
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
        "Step 2 – Calls: ED physician; OB and neonatal team called to ED.",
        "Step 3 – Birth: Delivery with the ED pack; baby dried, warmed, skin-to-skin.",
        "Step 4 – Neonatal Check: Neonatal team assesses; Apgar recorded.",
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
        "Prolonged Monitoring: CTG for an extended period (typically at least 4 hours) with contraction and bleeding checks.",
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
        "Was tachysystole recognised and acted on promptly?"
      ]
    }
  },
  {
    id: "WNB-NICU-KFSHRC", code: "NICU-Transfer", priority: "wave2",
    title: "NICU → KFSHRC Higher-Care Neonatal Transfer",
    department: "NICU / Inter-facility Transfer / KFSHRC",
    timing: { setup: 25, execution: 45, debrief: 25 },
    groups: ["NICU Physicians & Nursing", "Respiratory Therapy", "Neonatal Transport Team", "Transfer Coordination / Bed Management", "Patient Services", "IT/Health IT (HIS)"],
    goal: "Validate escalation of a neonate needing care beyond the AMH NICU's scope: referral to KFSHRC, preparation for transport, documentation and handover, and family communication.",
    content: {
      vignette: "A term baby born after a difficult delivery has moderate encephalopathy and meets criteria for therapeutic cooling, which is provided at KFSHRC. The NICU starts passive cooling, refers the baby and prepares for the neonatal transport team within the 6-hour window.",
      patient: { age: "Newborn, 2 hours", pmh: "Term, prolonged second stage, Apgar 3 and 5, cord pH 6.95", allergies: "—", vitals: "Lethargic, hypotonic | HR 150 | Temp 34.5°C (passive cooling) | ventilated" },
      objectives: [
        "Recognition: Encephalopathy assessed and cooling criteria documented.",
        "Referral: KFSHRC referral made with the clinical summary; acceptance and time recorded.",
        "Preparation: Passive cooling with temperature monitoring; transport incubator and team arranged.",
        "Handover: Records, imaging and blood results sent; handover to the transport team documented.",
        "Family: Parents counselled and consented; mother's ongoing care coordinated."
      ],
      steps: [
        "Step 1 – Assessment: Neonatologist documents cooling criteria.",
        "Step 2 – Referral: KFSHRC contacted; accepting consultant documented.",
        "Step 3 – Preparation: Passive cooling; lines; transport booked.",
        "Step 4 – Handover: Transport team arrives; handover and documents.",
        "Step 5 – Departure: Baby leaves within the time window; NICU encounter closed as transfer out."
      ],
      debriefTopics: [
        "Is it clear which neonates AMH NICU keeps and which go to KFSHRC?",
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
      vignette: "After an umbilical venous catheter and endotracheal tube are placed in a preterm baby, the neonatologist orders an urgent portable chest and abdominal X-ray to confirm positions before using the line.",
      patient: { age: "Newborn, 1 day (29 weeks)", pmh: "Preterm, ventilated, new UVC", allergies: "—", vitals: "Stable on ventilator | weight 1.2 kg" },
      objectives: [
        "Order: Urgent portable X-ray ordered on the neonate's record with the clinical question.",
        "Response: Radiographer attends within the target time; neonatal positioning in the incubator.",
        "Safety: Radiation protection for staff and nearby babies.",
        "Result: Image in PACS; position confirmed and documented before the line is used."
      ],
      steps: [
        "Step 1 – Order: Portable X-ray ordered.",
        "Step 2 – Attendance: Radiographer arrives with mobile unit.",
        "Step 3 – Imaging: Positioning; radiation safety; image taken.",
        "Step 4 – Review: Image available; neonatologist reviews; radiology report.",
        "Step 5 – Action: Line position accepted; documentation completed."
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
    goal: "Validate early pregnancy loss management for pregnancies under 20 weeks (kept in ED per policy): gynae consult, ultrasound, choice of management, day-case surgical management, histology and anti-D.",
    content: {
      vignette: "A 33-year-old woman at 9 weeks presents to ED with bleeding. Under 20 weeks, she stays in ED and gynaecology is consulted. Ultrasound shows a missed miscarriage; she chooses surgical management as a day case.",
      patient: { age: 33, pmh: "G3P1+1 at 9 weeks, blood group O Rh negative", allergies: "NKDA", vitals: "BP 118/70 | HR 84 | mild bleeding" },
      objectives: [
        "Policy: <20 weeks kept in ED; gynae consulted in ED.",
        "Assessment: Ultrasound booked and reported; options counselled.",
        "Day Case: Surgical management booked; consent; theatre.",
        "Results & Rh: Histology sent and followed up; anti-D given."
      ],
      steps: [
        "Step 1 – ED: Triage; <20 weeks → ED physician; gynae consult.",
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
        "Day of Surgery: Pregnancy test, WHO checklist, specimen labelling.",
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
      "Step 1 – Triage: Pregnancy ≥20 weeks; MEOWS abnormal (SBP 168) → exclusion; patient stays in ED.",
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
      ? "Neonatal Alert: AMH NICU team notified via the HIS; team present in theatre; resuscitaire and NICU bed prepared." : o);
    ldor.content.steps = ldor.content.steps.map(s => s.startsWith("Step 7")
      ? "Step 7 – Post-op: Mother to recovery; newborn registered and banded in theatre, admitted to the AMH NICU if required; all HIS entries completed." : s);
  }
})();
