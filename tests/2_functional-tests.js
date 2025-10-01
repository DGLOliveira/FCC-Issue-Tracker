const chaiHttp = require('chai-http');
const chai = require('chai');
const assert = chai.assert;
const server = require('../server');

chai.use(chaiHttp);

suite('Functional Tests', function() {
    let id_to_update_one = '';
    let id_to_update_two = '';
  suite('POST /api/issues/{project} => object with issue data', function() {
    test('All fields filled in', function(done) {
      chai
        .request(server)
        .post('/api/issues/test')
        .send({
          issue_title: 'Title',
          issue_text: 'text',
          created_by: 'Functional Test',
          assigned_to: 'Functional Test',
          status_text: 'In QA'
        })
        .end(function(err, res) {
          assert.equal(res.status, 200);
          assert.equal(res.body.issue_title, 'Title');
          assert.equal(res.body.issue_text, 'text');
          assert.equal(res.body.created_by, 'Functional Test');
          assert.equal(res.body.assigned_to, 'Functional Test');
          assert.equal(res.body.status_text, 'In QA');
          id_to_update_one = res.body._id;
          done();
        });
    });
    test('Only Required fields filled in', function(done) {
      chai
        .request(server)
        .post('/api/issues/test')
        .send({
          issue_title: 'Title 2',
          issue_text: 'text',
          created_by: 'Functional Test'
        })
        .end(function(err, res) {
          assert.equal(res.status, 200);
          assert.equal(res.body.issue_title, 'Title 2');
          assert.equal(res.body.issue_text, 'text');
          assert.equal(res.body.created_by, 'Functional Test');
          assert.equal(res.body.assigned_to, '');
          assert.equal(res.body.status_text, '');
          id_to_update_two = res.body._id;
          done();
        });
    });
    test('Missing required fields', function(done) {
      chai
        .request(server)
        .post('/api/issues/test')
        .send({
          issue_text: 'text',
          created_by: 'Functional Test',
        })
        .end(function(err, res) {
          assert.equal(res.status, 200);
          assert.equal(res.body.error, 'required field(s) missing');
          done();
        });
    });
  });
  suite('GET /api/issues/{project} => Array of objects with issue data', function() {
    test('No filter', function(done) {
      chai
        .request(server)
        .get('/api/issues/test')
        .query({})
        .end(function(err, res) {
          assert.equal(res.status, 200);
          assert.isArray(res.body);
          assert.property(res.body[0], 'issue_title');
          assert.property(res.body[0], 'issue_text');
          assert.property(res.body[0], 'created_on');
          assert.property(res.body[0], 'updated_on');
          assert.property(res.body[0], 'created_by');
          assert.property(res.body[0], 'assigned_to');
          assert.property(res.body[0], 'open');
          assert.property(res.body[0], 'status_text');
          assert.property(res.body[0], '_id');
          done();
        });
    });
    test('One filter', function(done) {
      chai
        .request(server)
        .get('/api/issues/test')
        .query({assigned_to: 'Functional Test'})
        .end(function(err, res) {
          assert.equal(res.status, 200);
          assert.isArray(res.body);
          assert.property(res.body[0], 'issue_title');
          assert.property(res.body[0], 'issue_text');
          assert.property(res.body[0], 'created_on');
          assert.property(res.body[0], 'updated_on');
          assert.property(res.body[0], 'created_by');
          assert.property(res.body[0], 'assigned_to');
          assert.property(res.body[0], 'open');
          assert.property(res.body[0], 'status_text');
          assert.property(res.body[0], '_id');
          res.body.forEach(issue => {
              assert.equal(issue.assigned_to, 'Functional Test');
          })
          done();
        });
    });
    test('Multiple filters', function(done) {
      chai
        .request(server)
        .get('/api/issues/test')
        .query({assigned_to: 'Functional Test', status_text: 'In QA'})
        .end(function(err, res) {
          assert.equal(res.status, 200);
          assert.isArray(res.body);
          assert.property(res.body[0], 'issue_title');
          assert.property(res.body[0], 'issue_text');
          assert.property(res.body[0], 'created_on');
          assert.property(res.body[0], 'updated_on');
          assert.property(res.body[0], 'created_by');
          assert.property(res.body[0], 'assigned_to');
          assert.property(res.body[0], 'open');
          assert.property(res.body[0], 'status_text');
          assert.property(res.body[0], '_id');
          res.body.forEach(issue => {
              assert.equal(issue.assigned_to, 'Functional Test');
              assert.equal(issue.status_text, 'In QA');
          })
          done();
        });
    });
  });
  suite('PUT /api/issues/{project} => text', function() {
    test('Missing required ID', function(done) {
      chai
        .request(server)
        .put('/api/issues/test')
        .send({})
        .end(function(err, res) {
          assert.equal(res.status, 200);
          assert.equal(res.body.error, 'missing _id');
          done();
        });
    });
    test('Invalid ID', function(done) {
      chai
        .request(server)
        .put('/api/issues/test')
        .send({_id: 123, assigned_to: 'Functional Test'})
        .end(function(err, res) {
          assert.equal(res.status, 200);
          assert.equal(res.body.error, 'could not update');
          assert.equal(res.body._id, 123);
          done();
        });
    });
    test('No fields to update', function(done) {
      chai
        .request(server)
        .put('/api/issues/test')
        .send({_id: id_to_update_one})
        .end(function(err, res) {
          assert.equal(res.status, 200);
          assert.equal(res.body.error, 'no update field(s) sent');
          assert.equal(res.body._id, id_to_update_one);
          done();
        });
    });
    test('One field to update', function(done) {
      chai
        .request(server)
        .put('/api/issues/test')
        .send({_id: id_to_update_one, assigned_to: 'Functional Test'})
        .end(function(err, res) {
          assert.equal(res.status, 200);
          assert.equal(res.body.result, 'successfully updated');
          assert.equal(res.body._id, id_to_update_one);
          done();
        });
    });
    test('Multiple fields to update', function(done) {
      chai
        .request(server)
        .put('/api/issues/test')
        .send({_id: id_to_update_two, assigned_to: 'Functional Test 2', issue_text: 'Updated text'})
        .end(function(err, res) {
          assert.equal(res.status, 200);
          assert.equal(res.body.result, 'successfully updated');
          assert.equal(res.body._id, id_to_update_two);
          done();
        });
    });
  });
  suite('Delete /api/issues/{project} => text', function() {
      test('Missing ID', function(done) {
        chai
          .request(server)
          .delete('/api/issues/test')
          .end(function(err, res) {
            assert.equal(res.status, 200);
            assert.equal(res.body.error, 'missing _id');
            done();
          });
      });
      test('Invalid ID', function(done) {
        chai
          .request(server)
          .delete('/api/issues/test')
          .send({_id: 123})
          .end(function(err, res) {
            assert.equal(res.status, 200);
            assert.equal(res.body.error, 'could not delete');
            assert.equal(res.body._id, 123);
            done();
          });
      });
      test('Valid ID', function(done) {
        chai
          .request(server)
          .delete('/api/issues/test')
          .send({_id: id_to_update_one})
          .end(function(err, res) {
            assert.equal(res.status, 200);
            assert.equal(res.body.result, 'successfully deleted');
            assert.equal(res.body._id, id_to_update_one);
            done();
          });
      });
  })
});
