import { bookdata } from "./data/bookdata";

function MyBook(props){
    return(
        <div className="container bg-success text-info p-5 m-5 w-50">
            <h2>My Book</h2>
            <p>Country is {props.country}</p>
            <p>Publication is {props.publication}</p>
            {bookdata.map((book) =>
            <p>{book.isbn}-{book.author}--{book.cost}</p>)}
            <table className="table table-striped">
                <thead>
                    <tr>
                        <th>ISBN</th>
                        <th>TITLE</th>
                        <th>AUTHOR</th>
                        <th>PRICE</th>
                        <th>CATEGORY</th>
                    </tr>
                </thead>
                <tbody>
                    {
                        bookdata.map((book)=>
                        <tr>
                            <td>{book.isbn}</td>
                            <td>{book.title}</td>
                            <td>{book.author}</td>
                            <td>{book.price}</td>
                            <td>{book.category}</td>
                        </tr>
                        )
                    }
                </tbody>
            </table>
        </div>
    )
}

export default MyBook;