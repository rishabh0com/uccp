import { initDB, createModel } from 'lyzr-architect'

let _model: any = null
export default async function getStatusLogModel() {
  if (!_model) {
    await initDB()
    _model = createModel('StatusLog', {
      complaint_id: { type: String, required: true },
      status: { type: String, required: true },
      remarks: { type: String, default: '' },
      updated_by: { type: String, default: 'System' },
    })
  }
  return _model
}
