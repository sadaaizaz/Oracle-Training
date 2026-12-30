var http=require('http')
    var add = require('./addition')

var server1 = http.createServer(function(req,resp){

    resp.write("<h1>HELLO WORLD</h1>")
    resp.write("<p> Greeting from nodejs </p>")
    resp.write(" number1 is " +add.a)
    resp.write(" number2 is " +add.b)
    resp.write(" sum is " +add.sum)

    resp.end('<br> end of program')
    })

    server1.listen(5000)
