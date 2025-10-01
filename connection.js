require('dotenv').config();
const mongoose = require("mongoose");
mongoose.connect(process.env.MONGO_URI);

const issues = mongoose.Schema({
    "projectId": {
        type: String,
        required: true
    },
    "issue_title": {
        type: String,
        required: true
    },
    "issue_text": {
        type: String,
        required: true
    },
    "created_on": {
        type: Date,
        default: Date.now
    },
    "updated_on": {
        type: Date,
        default: Date.now
    },
    "created_by": {
        type: String,
        required: true
    },
    "assigned_to": {
        type: String,
    },
    "open": {
        type: Boolean,
        default: true
    },
    "status_text": {
        type: String,
    }
});

const Issue = mongoose.model("Issue", issues);

const project = mongoose.Schema({
    "name": {
        type: String,
        required: true
    }
});

const Project = mongoose.model("Project", project);

exports.Issue = Issue;
exports.Project = Project;