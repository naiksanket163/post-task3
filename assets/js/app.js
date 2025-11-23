const cl = console.log;

const postContainer = document.getElementById("postContainer");
const postForm = document.getElementById("postForm");
const titleControl = document.getElementById("title");
const contentControl = document.getElementById("Content");
const userIdControl = document.getElementById("userId");
const AddpostBtn = document.getElementById("AddpostBtn");
const UpdatepostBtn = document.getElementById("UpdatepostBtn");
const loader = document.getElementById("loader");


let BASE_URL = `https://jsonplaceholder.typicode.com`

let POST_URL = `${BASE_URL}/posts`

function snackbar(title, icon) {
    Swal.fire({
        title,
        icon,
        timer: 3000
    })
}

function createCards(arr) {
    let result = arr.map(post => {
        return `
            <div class="card mb-3 shadow rounded" id="${post.id}">
                <div class="card-header">
                    <h3 class="m-0">${post.title}</h3>
                </div>
                <div class="card-body">
                    <p>
                        ${post.body} 
                    </p>
                </div>
                <div class="card-footer d-flex justify-content-between">
                    <button class="btn btn-sm btn-outline-primary" onclick="onEdit(this)">Edit</button>
                    <button class="btn btn-sm btn-outline-danger" onclick="onRemove(this)">Remove</button>
                </div>
            </div>`
    }).join('')

    postContainer.innerHTML = result
}


function fetchAllPosts() {

    //loader start / show (by removing d-none class)
    loader.classList.remove('d-none');

    let xhr = new XMLHttpRequest()

    xhr.open('GET', POST_URL)

    xhr.onload = function () {
        if (xhr.status >= 200 && xhr.status < 300) {
            let data = JSON.parse(xhr.response)
            cl(data)
            createCards(data)
        }else{
            // err

            //loader stop //hide (by adding d-none class)

        }
        loader.classList.add('d-none');
    };
    xhr.send(null)

}

fetchAllPosts();


function onPostSubmit(eve) {
    eve.preventDefault();

    let postObj = {
        title: titleControl.value,
        body: contentControl.value,
        userId: userIdControl.value
    }
    eve.target.reset();


    let xhr = new XMLHttpRequest()

    xhr.open("POST", POST_URL)

    xhr.onload = function () {
        if (xhr.status >= 200 && xhr.status < 300) {
            let res = JSON.parse(xhr.response)
            let card = document.createElement('div')
            card.className = `card mb-3 shadow rounded`
            card.id = res.id
            card.innerHTML = `
                    <div class="card-header">
                        <h3 class="m-0">${postObj.title}</h3>
                    </div>
                    <div class="card-body">
                        <p class="m-0">
                            ${postObj.body} 
                        </p>
                    </div>
                    <div class="card-footer d-flex justify-content-between">
                        <button class="btn btn-sm btn-outline-primary" onclick="onEdit(this)">Edit</button>
                        <button class="btn btn-sm btn-outline-danger" onclick="onRemove(this)">Remove</button>
                    </div>
                `;
            postContainer.append(card);

            snackbar(`New post created is successfully !!!`, 'success')

        } else {
            let err = `something went wrong while creating post`
        }

    }
    xhr.send(JSON.stringify(postObj))
}

function onRemove (ele) {
    Swal.fire({
  title: "Do you want to remove the changes?",
  showCancelButton: true,
  confirmButtonText: "Remove",
}).then((result) => {
    if(result.isConfirmed) {
        loader.classList.remove('d-none')
        let REMOVE_ID = ele.closest('.card').id;
    cl(REMOVE_ID)

    let REMOVE_URL =` ${BASE_URL}/posts/${REMOVE_ID}`

    let xhr = new XMLHttpRequest()

    xhr.open('DELETE', REMOVE_URL)

    xhr.onload = function () {
        if(xhr.status >= 200 && xhr.status < 300) {
            let res = xhr.response
            cl(res)
            snackbar(
               ` The post with id ${REMOVE_ID} is removed successfully !!!`,
                'success')
            ele.closest('.card').remove()
        }else{
            snackbar(`Something went wrong !!!`, 'error')
        }

        loader.classList.add('d-none')
    }
    xhr.send(null)
}

});

}


function onEdit(ele) {
    loader.classList.remove('d-none')
    let EDIT_ID = ele.closest('.card').id;
    cl(EDIT_ID)

    localStorage.setItem('EDIT_ID', EDIT_ID)

    let EDIT_URL =`${POST_URL}/${EDIT_ID}`

    let xhr = new XMLHttpRequest()

    xhr.open('GET', EDIT_URL);

    xhr.onload = function() {
        if(xhr.status >=200 && xhr.status < 300) {
            let res = JSON.parse ( xhr.response);
            cl(res)
            titleControl.value = res.title;
            contentControl.value = res.body;
            userIdControl.value = res.userId;

            AddpostBtn.classList.add('d-none')
            UpdatepostBtn.classList.remove('d-none')
        }else{
            snackbar(`Sommething went wrong !!!`,'error')
        }
        
        loader.classList.add('d-none')
    }
    xhr.send(null)
}


function onUpdateBlog () {
    let update_id = localStorage.getItem('EDIT_ID');
    cl(update_id)

    let UPDATED_OBJ = {
        title : titleControl.value,
        body : contentControl.value,
        userId : userIdControl.value,
        id : update_id
    }
    cl(UPDATED_OBJ);

    let UPDATED_URL =`${BASE_URL}/posts/${update_id}`;

    let xhr = new XMLHttpRequest();

    xhr.open('PATCH', UPDATED_URL);

    xhr.setRequestHeader("content-type", "application/json");

    xhr.onload = function() {
        cl(xhr.status)
        if(xhr.status >= 200 && xhr.status < 300) {
            let res = JSON.parse(xhr.response);
            cl(res);
            let card = document.getElementById(update_id);
            card.querySelector('.card-header h3').innerText = UPDATED_OBJ.title;
            card.querySelector('.card-body p').innerText = UPDATED_OBJ.body;

            postForm.reset();

            AddpostBtn.classList.remove('d-none');
            UpdatepostBtn.classList.add('d-none');

            snackbar(`Post updated successfully !!!`,'success');
        }else{
            snackbar(`Something went wrong !!!`,'error');
        }
    }

    xhr.send(JSON.stringify(UPDATED_OBJ));
}

    

postForm.addEventListener("submit", onPostSubmit);
UpdatepostBtn.addEventListener("click", onUpdateBlog);
