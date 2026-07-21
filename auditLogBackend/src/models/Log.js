import mongoose from 'mongoose';

const logSchema = new mongoose.Schema(
  {
    actor: { type: String, required: true, index: true },
    role: { type: String, required: true, index: true },
    action: { type: String, required: true, index: true },
    resource: { type: String, required: true },
    resourceType: { type: String, required: true, index: true },
    ipAddress: { type: String, required: true },
    region: { type: String, required: true, index: true },
    severity: { 
      type: String, 
      required: true, 
      enum: ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'],
      index: true 
    },
    status: { 
      type: String, 
      required: true, 
      enum: ['Resolved', 'Unresolved', 'Pending', 'Investigating'],
      index: true 
    },
    timestamp: { type: Date, required: true, index: true }
  },
  {
    timestamps: true
  }
);

// Create compound text index for efficient search across multiple fields
logSchema.index({ 
  actor: 'text', 
  action: 'text', 
  resource: 'text', 
  ipAddress: 'text' 
});

const Log = mongoose.model('Log', logSchema);

export default Log;
