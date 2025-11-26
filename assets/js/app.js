const cl = console.log;

const postContainer = document.getElementById('postContainer');
const postForm = document.getElementById('postForm');
const titleControl = document.getElementById('title');
const contentControl = document.getElementById('content');
const userIdControl = document.getElementById('userId');
const addBtn = document.getElementById('addBtn');
const updateBtn = document.getElementById('updateBtn');

function snackBar(title,icon){
	Swal.fire({
		title,
		icon,
		timer:1000
	})
}

let BASE_URL = `https://jsonplaceholder.typicode.com`;
let POST_URL = `${BASE_URL}/posts`;

const createCards = arr => {
    let result = arr.map(post => {
        return `
            <div class="card mb-4 shadow rounded" id="${post.id}">
                    <div class="card-header">
                        <h3>${post.title}</h3>
                    </div>
                    <div class="card-body">
                        <p>${post.body}</p>
                    </div>
                    <div class="card-footer d-flex justify-content-between">
                        <button class="btn btn-sm btn-outline-primary" onclick="onEdit(this)">EDIT</button>
                        <button class="btn btn-sm btn-outline-danger" onclick="onRemove(this)">REMOVE</button>
                    </div>
                </div>
        `
    }).join('')
    // cl(result)
    postContainer.innerHTML = result
}


function fetchAllPosts(){
    //1 create instance
let xhr = new XMLHttpRequest;

//2 configuration by using open()method
// open(method: string, url: string | URL): void
xhr.open("GET", POST_URL)

//3 Onload to get the DATA
xhr.onload = function() {
    if(xhr.status >= 200 && xhr.status <= 299){
        let data = JSON.parse(xhr.response)
        // cl(data)
        createCards(data)
    }
}

//4 send request to BE
xhr.send(null)
}
fetchAllPosts()

function onRemove(ele){
    Swal.fire({
  title: "Do you want to Delete the post?",
  showCancelButton: true,
  confirmButtonText: "Yes, Remove it",
}).then((result) => {
  if (result.isConfirmed) {
    loader.classList.remove("d-none")

     let REMOVE_ID = ele.closest('.card').id;
    cl(REMOVE_ID)

    //1 remove url 
    let REMOVE_URL = `${BASE_URL}/posts/${REMOVE_ID}`
    cl(REMOVE_URL)

    let xhr = new XMLHttpRequest; 

    xhr.open("DELETE", REMOVE_URL);

    xhr.onload = function(){
        if(xhr.status >= 200 && xhr.status <= 299){
            let res = xhr.response;
            ele.closest('.card').remove()
            loader.classList.add("d-none")
            snackBar('Post Removed Successfully!!!', 'success')
        }else{
            snackBar('Something went wrong!!!', 'error')
        }
    }

    xhr.send(null);
  }
});

}

function onEdit(ele){
    let EDIT_ID = ele.closest('.card').id;
    cl(EDIT_ID)

    localStorage.setItem('EDIT_ID', EDIT_ID);

    let EDIT_URL = `${POST_URL}/${EDIT_ID}`
    cl(EDIT_URL)

    loader.classList.remove("d-none")

    let xhr = new XMLHttpRequest;

    xhr.open("GET", EDIT_URL);

    xhr.onload = function(){
        if(xhr.status >= 200 && xhr.status <= 299){
            let res = JSON.parse(xhr.response);

            titleControl.value = res.title,
            contentControl.value = res.body,
            userIdControl.value = res.userId

            addBtn.classList.add('d-none');
            updateBtn.classList.remove('d-none')
            loader.classList.add("d-none")
        }else{
            loader.classList.add("d-none")
            snackBar('Something Went Wrong', 'error')
        }
    }

    xhr.send(null)
}

function onPostSubmit(eve){
    eve.preventDefault()

    let postObj = {
        title: titleControl.value,
        body: contentControl.value,
        userId: userIdControl.value
    }
    eve.target.reset()
    cl(postObj)

    //1 create Instance
    let xhr = new XMLHttpRequest;

    //2 open method
    xhr.open("POST", POST_URL)

    //3 onload
    xhr.onload = function() {
        if(xhr.status >= 200 && xhr.status <= 299){
            let res = JSON.parse(xhr.response)
            cl(res)

            let card = document.createElement('div');
            card.className = 'card mb-4 shadow rounded';
            card.id = this.response.id
            card.innerHTML = `
                <div class="card-header">
                        <h3>${postObj.title}</h3>
                    </div>
                    <div class="card-body">
                        <p>${postObj.body}</p>
                    </div>
                    <div class="card-footer d-flex justify-content-between">
                        <button class="btn btn-sm btn-outline-primary" onclick="onEdit(this)">EDIT</button>
                        <button class="btn btn-sm btn-outline-danger" onclick="onRemove">REMOVE</button>
                    </div>
            `
            postContainer.append(card);
            snackBar("New post is created successfully !!","success");
            eve.target.reset();
        }else{
            snackBar('somthing went wrong !!!','error');
        }
    }

    //4 send
    xhr.send(JSON.stringify(postObj))
}

function onUpdateBtn(){
    UPDATE_ID = localStorage.getItem('EDIT_ID');
    cl(UPDATE_ID);

    let UpdatedObj = {
        title : titleControl.value,
        body : contentControl.value,
        userId : userIdControl.value,
        id : UPDATE_ID
    }
    cl(UpdatedObj);

    let UPDATED_URL = `${POST_URL}/${UPDATE_ID}`

    loader.classList.remove("d-none")

    let xhr = new XMLHttpRequest;

    xhr.open("PATCH", UPDATED_URL);

    xhr.onload = function(){
        if(xhr.status >= 200 && xhr.status <= 299){
            let res = JSON.parse(xhr.response)

            let card = document.getElementById(UPDATE_ID)
            card.querySelector('.card-header h3').innerHTML = UpdatedObj.title ;
            card.querySelector('.card-body p').innerHTML = UpdatedObj.body ;

            postForm.reset();
            addBtn.classList.remove('d-none');
            updateBtn.classList.add('d-none');

            loader.classList.add("d-none")
            snackBar(`Post is Updated successfully!!!`,`success`)
        }else{
            snackBar(`Something went wrong!!!`,`error`)
        }
    }

    xhr.send(JSON.stringify(UpdatedObj))

}

postForm.addEventListener('submit', onPostSubmit)
updateBtn.addEventListener('click', onUpdateBtn)


