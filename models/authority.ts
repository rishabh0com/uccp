import { initDB, createModel } from 'lyzr-architect'

let _model: any = null
export default async function getAuthorityModel() {
  if (!_model) {
    await initDB()
    _model = createModel('Authority', {
      department: { type: String, required: true },
      state: { type: String, default: '' },
      district: { type: String, default: '' },
      officer_name: { type: String, default: '' },
      phone: { type: String, default: '' },
      email: { type: String, default: '' },
      portal_url: { type: String, default: '' },
      twitter_handle: { type: String, default: '' },
      facebook_url: { type: String, default: '' },
      whatsapp: { type: String, default: '' },
      avg_response_days: { type: Number, default: 0 },
      resolution_rate: { type: Number, default: 0 },
    })
  }
  return _model
}
