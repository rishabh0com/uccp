import { initDB, createModel } from 'lyzr-architect'

let _model: any = null
export default async function getComplaintModel() {
  if (!_model) {
    await initDB()
    _model = createModel('Complaint', {
      complaint_id: { type: String, required: true },
      category: { type: String, default: '' },
      sub_category: { type: String, default: '' },
      description: { type: String, default: '' },
      media_urls: { type: [String], default: [] },
      geotag: { type: String, default: '' },
      severity: { type: String, enum: ['Low', 'Medium', 'High', 'Critical'], default: 'Medium' },
      status: { type: String, default: 'Filed' },
      authority_department: { type: String, default: '' },
      authority_officer: { type: String, default: '' },
      authority_email: { type: String, default: '' },
      authority_phone: { type: String, default: '' },
      ai_report: { type: String, default: '' },
      analysis_summary: { type: String, default: '' },
      pdf_url: { type: String, default: '' },
      citizen_rights: { type: String, default: '' },
      suggested_action: { type: String, default: '' },
    })
  }
  return _model
}
