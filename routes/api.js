'use strict';
const Issue = require('../connection.js').Issue;
const Project = require('../connection.js').Project;
const mongoose = require('mongoose');

module.exports = function (app) {

  app.route('/api/issues/:project')

    .get(async function (req, res) {
      let projectObject = await Project.findOne({ name: req.params.project });
      if (!projectObject) {
        res.json({ error: 'could not find project' });
      } else {
        let issues;
        if (req.query) {
          issues = await Issue.find({ projectId: projectObject._id, ...req.query });
        } else {
          issues = await Issue.find({ projectId: projectObject._id });
        }
        let issuesArray = [];
        if (!issues) {
          res.json({ error: 'could not find issues' });
        } else {
          for (let i = 0; i < issues.length; i++) {
            issuesArray.push({
              assigned_to: issues[i].assigned_to,
              status_text: issues[i].status_text,
              open: issues[i].open,
              _id: issues[i]._id,
              issue_title: issues[i].issue_title,
              issue_text: issues[i].issue_text,
              created_by: issues[i].created_by,
              created_on: issues[i].created_on,
              updated_on: issues[i].updated_on,
            });
          };
          res.json(issuesArray);
        }
      }
    })

    .post(async function (req, res) {
      let project = req.params.project;
      //Check for missing required fields
      if (!req.body.issue_title || !req.body.issue_text || !req.body.created_by) {
        res.send({ error: 'required field(s) missing' });
      } else {
        const { issue_title, issue_text, created_by, assigned_to, status_text } = req.body;
        let currentProject = await Project.findOne({ name: project });
        if (!currentProject) {
          currentProject = new Project({ name: project });
          currentProject = await currentProject.save();
        }
        if (!currentProject) {
          res.send({ error: 'could not add new project' });
          return;
        }
        let newIssue = new Issue({
          projectId: currentProject._id,
          issue_title: issue_title,
          issue_text: issue_text,
          created_by: created_by,
          assigned_to: assigned_to ? assigned_to : '',
          status_text: status_text ? status_text : '',
        });
        newIssue = await newIssue.save();
        if (!newIssue) {
          res.send({ error: 'could not add new issue' });
          return;
        } else {
          res.send({
            assigned_to: newIssue.assigned_to,
            status_text: newIssue.status_text,
            open: true,
            _id: newIssue._id,
            issue_title: newIssue.issue_title,
            issue_text: newIssue.issue_text,
            created_by: newIssue.created_by,
            created_on: newIssue.created_on,
            updated_on: newIssue.updated_on,
          });
        }
      }
    })

    .put(async function (req, res) {
      try {
        let project = req.params.project;
        const projectObject = await Project.findOne({ name: project });
        if (!projectObject) {
          res.send({ error: 'could not find project' });
        } else if (!req.body._id) {
          res.send({ error: 'missing _id' });
        } else if(!mongoose.isValidObjectId(String(req.body._id))) {
          res.send({ error: 'could not update', '_id': req.body._id });
          return;
        } else if (!req.body.issue_title && !req.body.issue_text && !req.body.created_by && !req.body.assigned_to && !req.body.status_text && !req.body.open) {
          res.send({ error: 'no update field(s) sent', '_id': req.body._id });
        } else {
          const { _id, issue_title, issue_text, created_by, assigned_to, status_text, open } = req.body;
          let updateData = {};
          if (issue_title) updateData.issue_title = issue_title;
          if (issue_text) updateData.issue_text = issue_text;
          if (created_by) updateData.created_by = created_by;
          if (assigned_to) updateData.assigned_to = assigned_to;
          if (status_text) updateData.status_text = status_text;
          if (open) updateData.open = open;
          updateData.updated_on = new Date();
          let issue = await Issue.findOneAndUpdate({ _id: _id }, { $set: updateData }, { new: true });
          if (!issue) {
            res.send({ error: 'could not update', '_id': _id });
          } else {
            await issue.save();
            res.send({ result: 'successfully updated', '_id': _id });
          }
        }
      }
      catch (e) {
        console.log(e);
        res.send({ error: 'could not update', '_id': _id });
      }
    })

    .delete(async function (req, res) {
      try {
        if (!req.body._id) {
          res.send({ error: 'missing _id' });
        } else if(!mongoose.isValidObjectId(String(req.body._id))) {
          res.send({ error: 'could not delete', '_id': req.body._id });
        } else {
          const _id = req.body._id;
          let issue = await Issue.deleteOne({ _id: _id });
          if (issue.deletedCount === 0 || !issue) {
            res.send({ error: 'could not delete', '_id': _id });
          } else {
            res.send({ result: 'successfully deleted', '_id': _id });
          }
        }
      } catch (e) {
        console.log(e);
        res.send({ error: 'could not delete', '_id': _id });
      }
    });

};
