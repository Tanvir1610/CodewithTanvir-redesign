/** Human labels for stored answer keys (must match apps-script/CareersForm.gs). Grouped by form section. */
export const ANSWER_SECTIONS: { title: string; fields: [key: string, label: string][] }[] = [
  { title: 'Personal information', fields: [
    ['full_name', 'Full name'], ['email', 'Email'], ['phone', 'Mobile number'], ['city_state', 'City & state'], ['linkedin', 'LinkedIn'],
  ] },
  { title: 'Education', fields: [
    ['college', 'College / University'], ['qualification', 'Qualification'], ['branch', 'Branch / Specialization'],
    ['year_of_study', 'Year of study'], ['graduation_year', 'Graduation year'],
  ] },
  { title: 'Technical skills', fields: [
    ['owns_android', 'Owns an Android phone'], ['device_model', 'Device model'], ['android_version', 'Android version'],
    ['tested_before', 'Tested an Android app before'], ['experience_level', 'Experience level'], ['manual_testing', 'Manual testing'],
    ['bug_reporting', 'Bug reporting'], ['tools_used', 'Tools used'],
  ] },
  { title: 'Practical testing knowledge', fields: [
    ['q_login_screen', 'How would you test an Android login screen?'], ['q_test_scenarios', 'Five+ test scenarios'],
    ['q_bug_report', 'What a good bug report contains'], ['q_app_crash', 'If an app crashes repeatedly'], ['used_bug_tracker', 'Used Jira / bug tracker'],
  ] },
  { title: 'Availability', fields: [
    ['joining_date', 'Expected joining date'], ['hours_per_week', 'Hours per week'], ['duration_pref', 'Duration preference'],
    ['remote_ok', 'Comfortable working remotely'], ['meetings_ok', 'Can attend online meetings'],
  ] },
  { title: 'Portfolio', fields: [
    ['resume_url', 'Résumé'], ['github', 'GitHub'], ['portfolio', 'Portfolio'], ['project_links', 'Project links'],
  ] },
  { title: 'Declarations', fields: [
    ['decl_accurate', 'Information is accurate'], ['decl_consent', 'Consent to processing'], ['decl_no_guarantee', 'Understands no guarantee'],
  ] },
]

export const KNOWN_KEYS = new Set(ANSWER_SECTIONS.flatMap(s => s.fields.map(f => f[0])))
