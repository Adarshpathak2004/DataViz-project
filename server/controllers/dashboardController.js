import mongoose from 'mongoose';
import {randomUUID} from 'crypto';

import Dashboard from '../models/dashboard.js';

import Workspace from '../models/workspace.js';

import Chart from '../models/Chart.js';

import Dataset from '../models/datasets.js';

import User from '../models/user.js';

import { getWorkspaceRole, roleSatisfies } from '../utils/workspaceAccess.js';



// 





//  Build chart snapshot array used in version history.
//  Dashboard charts are raw config objects (not Chart collection refs), so a
//  snapshot is just a deep copy of whatever is currently on the dashboard.
function buildChartSnapshot(charts) {
    if (!Array.isArray(charts) || charts.length === 0) {
        return [];
    }
    return JSON.parse(JSON.stringify(charts));
}


// Generic access checker for dashboard + workspace role



// Create dashboard (editor/admin)
export async function createDashboard(req, res) {
    try{
        const {workspaceId}= req.params;
        const userId = req.userId;

        const workspace=await Workspace.findById(workspaceId);
        if(!workspace){
            return res.status(404).json({message:'Workspace not found'});
        }

        const user=await User.findById(userId);
        if(!user){
            return res.status(404).json({message:'User not found'});
        }

        const {name,description=''} = req.body;

        if(!name){
            return res.status(400).json({message:'Name is required'});
        }

        

      


        const role = await getWorkspaceRole(workspaceId, userId);
        if (!roleSatisfies(role, 'editor')) {
            return res.status(403).json({message:'You are not allowed to create dashboard in this workspace'});
        }

        const newDashboard = new Dashboard({
            name,
            description,
            workspaceId,
            createdBy: userId,
            charts:[],
            versionHistory:[],
        });

        await newDashboard.save();
        await Workspace.findByIdAndUpdate(workspaceId, {$push: {dashboards: newDashboard._id}});
        
        return res.status(201).json({
            message: 'Dashboard created successfully',
            dashboard: newDashboard
        });
    }
    catch(err){
        console.error(err);
        return res.status(500).json({message:'Internal server error'});
    }


    };


//      GET /api/dashboards?workspaceId=...
//   List dashboards in one workspace (viewer+)
export async function getDashboard(req, res) {
            try{

                const {workspaceId} = req.params;

                if(!workspaceId || !mongoose.Types.ObjectId.isValid(workspaceId)){
                    return res.status(400).json({message:'Invalid workspaceId'});
                }

                const role = await getWorkspaceRole(workspaceId, req.userId);
                if (!role) {
                    return res.status(403).json({message:'You do not have access to this workspace'});
                }

                const dashboards=await Dashboard.find({workspaceId})
                .sort({updatedAt:-1})
                .select('-versionHistory') //this line will exclude the versionhistory field from the returned documents, which can help reduce the amount of data sent over the network and improve performance, especially if the versionhistory field contains a large amount of data.
                return res.status(200).json({message:"Dashboards found", dashboards});
            }
            catch(err){
                console.error(err);
                return res.status(500).json({message:'Internal server error'});

            }
        };


    //   GET /api/dashboards/:id
//   Fetch one dashboard with charts (viewer+)

export async function getDashboardById(req, res) {
    try{
       
        const {dashboardId} = req.params;

        if(!mongoose.Types.ObjectId.isValid(dashboardId)){
            return res.status(400).json({message:'Invalid dashboard id'});
        }

        const dashboard=await Dashboard.findById(dashboardId);

            if(!dashboard){
                return res.status(404).json({message:'Dashboard not found'});
            }

            const role = await getWorkspaceRole(dashboard.workspaceId, req.userId);
            if (!role) {
                return res.status(403).json({message:'You do not have access to this workspace'});
            }

            return res.status(200).json({message:"Dashboard found", dashboard});
        }
        
        catch(err){
            console.error(err);
            return res.status(500).json({message:'Internal server error'});
        }
    };
    //not yet checked.

//         PATCH /api/dashboards/:id
//   Update metadata and save version snapshot (editor/admin)


export async function updateDashboard(req, res) {
    try{
         const {dashboardId} = req.params;
         const userId = req.userId;
        const {name, description, charts,saveVersion=true} = req.body;
        if(!mongoose.Types.ObjectId.isValid(dashboardId)){
            return res.status(400).json({message:'Invalid dashboard id'});
        }
        
        const user=await User.findById(userId);
        if(!user){
            return res.status(404).json({message:'User not found'});
        }

       const dashboard=await Dashboard.findById(dashboardId);
        if(!dashboard){
            return res.status(404).json({message:'Dashboard not found'});
        }

        const role = await getWorkspaceRole(dashboard.workspaceId, userId);
        if (!roleSatisfies(role, 'editor')) {
            return res.status(403).json({message:'You are not allowed to update this dashboard'});
        }

        if(name) dashboard.name=name;
        if(description) dashboard.description=description;
        if(charts && Array.isArray(charts)) dashboard.charts=charts;


        if(saveVersion){
            const chartSnapshot=buildChartSnapshot(dashboard.charts);
            dashboard.versionHistory.push({
                savedAt:new Date(),
                savedBy:userId,
                savedByName: user.name,
                charts:chartSnapshot,
            });
        }
        await dashboard.save();

        const io = req.app.get('io');
        if (io) {
            io.to(String(dashboard.workspaceId)).emit('dashboard:updated', {
                dashboardId: String(dashboard._id),
                charts: dashboard.charts,
                updatedByName: user.name,
                updatedById: userId,
            });
        }

        return res.status(200).json({message:'Dashboard updated', dashboard});
    }
    catch(err){
        console.error(err);
        return res.status(500).json({message:'Internal server error'});
        }
    };


//       DELETE /api/dashboards/:id
//   Delete dashboard and its charts (admin only)

export async function deleteDashboard(req, res) {

    try{
       const{dashboardId}=req.params;
       const userId = req.userId;
        if(!mongoose.Types.ObjectId.isValid(dashboardId)){
            return res.status(400).json({message:'Invalid dashboard id'});
        }

        const dashboard=await Dashboard.findById(dashboardId);
        if(!dashboard){
            return res.status(404).json({message:'Dashboard not found'});
        }
          
        const role = await getWorkspaceRole(dashboard.workspaceId, userId);
        if (role !== 'admin') {
            return res.status(403).json({message:'You are not allowed to delete this dashboard'});
        }

        await Chart.deleteMany({_id:{$in:dashboard.charts},dashboard:dashboard._id});
        await Dashboard.deleteOne({_id:dashboard._id});
        return res.status(200).json({message:'Dashboard and its charts deleted successfully'});
    }

    catch(err){
        console.error(err);
        return res.status(500).json({message:'Internal server error'});
    }
};


// GET /api/dashboards/:id/versions
//   Fetch version history (viewer+)

export async function getDashboardVersions(req, res) {
    try{
        const {dashboardId} = req.params;
        if(!mongoose.Types.ObjectId.isValid(dashboardId)){
            return res.status(400).json({message:'Invalid dashboard id'});
        }
       



        
        const dashbard=await Dashboard.findById(dashboardId).select('versionHistory workspaceId');

        if(!dashbard){
            return res.status(404).json({message:'Dashboard not found'});
        }

        const role = await getWorkspaceRole(dashbard.workspaceId, req.userId);
        if (!role) {
            return res.status(403).json({message:'You do not have access to this workspace'});
        }

        return res.status(200).json({message:"Dashboard versions fetched successfully", versions: dashbard.versionHistory || []});

    }
    catch(err){
        console.error(err);
        return res.status(500).json({message:'Internal server error'});
    }
};


// POST /api/dashboard/restore/:dashboardId/:versionId  (editor/admin)
//   Rolls dashboard.charts back to a past snapshot. The restore itself is
//   saved as a NEW version entry (not a history rewrite) so "what did this
//   look like before the restore" is never lost either.
export async function restoreDashboardVersion(req, res) {
    try {
        const { dashboardId, versionId } = req.params;
        const userId = req.userId;

        if (!mongoose.Types.ObjectId.isValid(dashboardId)) {
            return res.status(400).json({ message: 'Invalid dashboard id' });
        }

        const user = await User.findById(userId);
        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        const dashboard = await Dashboard.findById(dashboardId);
        if (!dashboard) {
            return res.status(404).json({ message: 'Dashboard not found' });
        }

        const role = await getWorkspaceRole(dashboard.workspaceId, userId);
        if (!roleSatisfies(role, 'editor')) {
            return res.status(403).json({ message: 'You are not allowed to restore versions of this dashboard' });
        }

        const version = dashboard.versionHistory.id(versionId);
        if (!version) {
            return res.status(404).json({ message: 'Version not found' });
        }

        const restoredCharts = buildChartSnapshot(version.charts);
        dashboard.charts = restoredCharts;
        dashboard.versionHistory.push({
            savedAt: new Date(),
            savedBy: userId,
            savedByName: user.name,
            note: `Restored from the version saved ${new Date(version.savedAt).toLocaleString()}`,
            charts: restoredCharts,
        });

        await dashboard.save();

        const io = req.app.get('io');
        if (io) {
            io.to(String(dashboard.workspaceId)).emit('dashboard:updated', {
                dashboardId: String(dashboard._id),
                charts: dashboard.charts,
                updatedByName: user.name,
                updatedById: userId,
            });
        }

        return res.status(200).json({ message: 'Version restored', dashboard });
    } catch (err) {
        console.error(err);
        return res.status(500).json({ message: 'Internal server error' });
    }
}

// POST /api/dashboard/share/:dashboardId  (editor/admin)
// Turns sharing on and (re)issues a token if one doesn't exist yet. Calling
// this again on an already-shared dashboard just returns the same link —
// it does not rotate the token, so previously-shared links keep working.
export async function shareDashboard(req, res) {
    try {
        const { dashboardId } = req.params;
        if (!mongoose.Types.ObjectId.isValid(dashboardId)) {
            return res.status(400).json({ message: 'Invalid dashboard id' });
        }

        const dashboard = await Dashboard.findById(dashboardId);
        if (!dashboard) {
            return res.status(404).json({ message: 'Dashboard not found' });
        }

        const role = await getWorkspaceRole(dashboard.workspaceId, req.userId);
        if (!roleSatisfies(role, 'editor')) {
            return res.status(403).json({ message: 'You are not allowed to share this dashboard' });
        }

        if (!dashboard.shareToken) {
            dashboard.shareToken = randomUUID().replace(/-/g, '');
        }
        dashboard.isPublic = true;
        await dashboard.save();

        const clientUrl = process.env.CLIENT_URL || 'http://localhost:5173';
        return res.status(200).json({
            message: 'Dashboard is now shared',
            isPublic: true,
            shareToken: dashboard.shareToken,
            shareUrl: `${clientUrl}/share/${dashboard.shareToken}`,
        });
    } catch (err) {
        console.error(err);
        return res.status(500).json({ message: 'Internal server error' });
    }
}

// POST /api/dashboard/unshare/:dashboardId  (editor/admin)
// Turns sharing off. The token itself is left in place (not deleted) so
// re-sharing later reuses the same link rather than minting a new one.
export async function unshareDashboard(req, res) {
    try {
        const { dashboardId } = req.params;
        if (!mongoose.Types.ObjectId.isValid(dashboardId)) {
            return res.status(400).json({ message: 'Invalid dashboard id' });
        }

        const dashboard = await Dashboard.findById(dashboardId);
        if (!dashboard) {
            return res.status(404).json({ message: 'Dashboard not found' });
        }

        const role = await getWorkspaceRole(dashboard.workspaceId, req.userId);
        if (!roleSatisfies(role, 'editor')) {
            return res.status(403).json({ message: 'You are not allowed to unshare this dashboard' });
        }

        dashboard.isPublic = false;
        await dashboard.save();

        return res.status(200).json({ message: 'Dashboard is no longer shared', isPublic: false });
    } catch (err) {
        console.error(err);
        return res.status(500).json({ message: 'Internal server error' });
    }
}

// GET /api/dashboard/share/:token  (PUBLIC — no auth, deliberately)
// Returns everything the read-only viewer needs in one call, including the
// referenced datasets' parsedData — a public viewer has no JWT to pass the
// normal dataset role check, so the alternative would be making individual
// dataset routes public too, which would leak them outside the share link's
// own scope. Bundling avoids that.
export async function getSharedDashboard(req, res) {
    try {
        const { token } = req.params;

        const dashboard = await Dashboard.findOne({ shareToken: token, isPublic: true });
        if (!dashboard) {
            return res.status(404).json({ message: 'This share link is invalid or is no longer public' });
        }

        const datasetIds = [
            ...new Set((dashboard.charts || []).map((c) => c.datasetId).filter(Boolean)),
        ];
        const datasets = await Dataset.find({ _id: { $in: datasetIds } }).select(
            'name columns ParsedData rowCount'
        );

        return res.status(200).json({
            dashboard: {
                _id: dashboard._id,
                name: dashboard.name,
                description: dashboard.description,
                charts: dashboard.charts,
                updatedAt: dashboard.updatedAt,
            },
            datasets,
        });
    } catch (err) {
        console.error(err);
        return res.status(500).json({ message: 'Internal server error' });
    }
}
