var http=require('http')
var emp=require('./employee')

http.createServer((req,resp)=>{
    resp.write(JSON.stringify(emp))
    resp.write('<table>');
    resp.write('<tr><th>ID</th><th>Name</th><th>Salary</th></tr>');
    emp.forEach(e=>{
        resp.write(`<tr><td> ${e.id}</td><td>${e.name}</td><td>${e.salary}</td></tr>`)
    });
    resp.write('<table')
    resp.end()
}).listen(3000)