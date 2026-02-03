async function getData() {
    try {
        const res = await fetch('http://localhost:3000/posts');
        const posts = await res.json();
        const body = document.getElementById('table_body');
        body.innerHTML = '';

        for (const post of posts) {
            const style = post.isDeleted
                ? "style='text-decoration: line-through; color: gray;'"
                : '';

            body.innerHTML += `<tr ${style}>
                <td>${post.id}</td>
                <td>${post.title}</td>
                <td>${post.views}</td>
                <td>
                    <button type="button" onclick='softDelete("${post.id}")'>Delete</button>
                    <button type="button" onclick='loadToForm("${post.id}")'>Edit</button>
                </td>
            </tr>`;
        }
    } catch (error) {
        console.error(error);
    }
}

async function loadToForm(id) {
    try {
        const res = await fetch('http://localhost:3000/posts/' + id);
        if (!res.ok) return;
        const post = await res.json();

        document.getElementById('txt_id').value = post.id;
        document.getElementById('txt_title').value = post.title;
        document.getElementById('txt_views').value = post.views;
    } catch (error) {
        console.error(error);
    }
}

async function Save() {
    try {
        const id = document.getElementById('txt_id').value.trim();
        const title = document.getElementById('txt_title').value.trim();
        const viewsRaw = document.getElementById('txt_views').value.trim();
        const views = viewsRaw === '' ? 0 : Number(viewsRaw);

        if (id) {
            // EDIT (keep existing isDeleted and other properties)
            const oldRes = await fetch('http://localhost:3000/posts/' + id);
            if (!oldRes.ok) return;
            const oldPost = await oldRes.json();

            await fetch('http://localhost:3000/posts/' + id, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    ...oldPost,
                    title,
                    views
                })
            });
        } else {
            // CREATE → ID tự tăng
            const allRes = await fetch('http://localhost:3000/posts');
            const posts = await allRes.json();

            const maxId = posts.length ? Math.max(...posts.map(p => Number(p.id) || 0)) : 0;
            const newId = String(maxId + 1);

            await fetch('http://localhost:3000/posts', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    id: newId,
                    title,
                    views,
                    isDeleted: false
                })
            });
        }

        clearForm();
        getData();
    } catch (error) {
        console.error(error);
    }
}

async function softDelete(id) {
    try {
        const res = await fetch('http://localhost:3000/posts/' + id);
        if (!res.ok) return;
        const post = await res.json();

        await fetch('http://localhost:3000/posts/' + id, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                ...post,
                isDeleted: true
            })
        });

        getData();
    } catch (error) {
        console.error(error);
    }
}

function clearForm() {
    document.getElementById('txt_id').value = '';
    document.getElementById('txt_title').value = '';
    document.getElementById('txt_views').value = '';
}

getData();