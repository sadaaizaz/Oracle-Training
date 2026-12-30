const employee =[
    {
        "id":101,
        "name":"suresh kumar",
        "salary":20000
    },
    {
        "id":102,
        "name":"mukeh kumar",
        "salary":21000
    },
    {
        "id":103,
        "name":"ramesh kumar",
        "salary":22000
    }
]
console.log(JSON.stringify(employee))
console.log(JSON.stringify(employee[0]))
console.log(JSON.stringify(employee[1]))

console.log('using for each method\n')
employee.forEach(element =>{
    console.log(element)
});
console.log('sorted by name')

employee.sort((a,b)=>{
    return (a.name.localeCompare(b.name))
})

employee.forEach(
    element=>{
        console.log(element)
    }
)

console.log('sorted by salary')

employee.sort((a,b)=>{
    return (a.salary-b.salary)
})
employee.forEach(
    employee=>{
        console.log(element)
    }
)