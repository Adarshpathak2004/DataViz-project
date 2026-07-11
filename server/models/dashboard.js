import mongoose from "mongoose";
import { Schema } from "mongoose";




const dashboardSchema = new Schema({
    name:{
        type: String,
        required: true

    },
    description:{
        type: String,
        default:""
    },
    
        workspaceId:{
            type: mongoose.Schema.Types.ObjectId,
            ref: "Workspace",
           
            index: true
    },
    createdBy:{
        type:mongoose.Schema.Types.ObjectId,
        ref: "User",
       

        index: true
    },
    // Charts on the canvas are stored as raw config snapshots (id, title,
    // chartType, color, legend/tooltip flags, aggregation, sort, data,
    // position, size) rather than refs to the separate Chart collection --
    // the dashboard canvas builds/edits charts client-side and only needs to
    // persist+restore that shape, it doesn't create standalone Chart docs.
    charts: [mongoose.Schema.Types.Mixed],

    // Public sharing: a share link is always read-only. Editor/admin-level
    // access to a dashboard only ever comes from real workspace membership
    // (see WorkspaceMember) -- an anonymous link can't be granted edit
    // rights, that would mean unauditable, unrevocable-per-person write
    // access to workspace data.
    isPublic: {
        type: Boolean,
        default: false,
    },
    shareToken: {
        type: String,
        unique: true,
        sparse: true,
    },

    versionHistory: [
    {
      savedAt:{
           type: Date,
           default: Date.now
      },

      savedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
      },
      savedByName: {
        type: String,
      },
      note: {
        type: String,
      },
      charts: [mongoose.Schema.Types.Mixed]
    }
  ],
},
{
    timestamps: true
}

);

const Dashboard = mongoose.model("Dashboard", dashboardSchema);

export default Dashboard;


