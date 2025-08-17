// Supabase Config
      const SUPABASE_URL = 'https://qgogttuweaplxelmorkx.supabase.co';
  const SUPABASE_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InFnb2d0dHV3ZWFwbHhlbG1vcmt4Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTM1NDQ0ODYsImV4cCI6MjA2OTEyMDQ4Nn0.NY1S4g4mlnwdX3Jltd7Ifr-5t9I0GTHu6ID0oZ6u5OQ';
   const client = supabase.createClient(SUPABASE_URL, SUPABASE_KEY);
   console.log(client);

    let tasks = [];

    // Fetch tasks (Supabase → localStorage fallback)
    async function fetchTasks() {
      try {
        const { data, error } = await client.from("todos").select("*").order("created_at", { ascending: false });
        if (error) throw error;

        tasks = data.map(t => ({
          id: t.id,
          text: t.task,
          date: t.date,
          completed: t.status
        }));

        localStorage.setItem("tasks", JSON.stringify(tasks));
      } catch (err) {
        console.warn("Supabase fetch failed, loading from localStorage", err);
        tasks = JSON.parse(localStorage.getItem("tasks")) || [];
      }
      renderTasks();
    }

    function renderTasks() {
      const list = document.getElementById("taskList");
      list.innerHTML = "";
      tasks.forEach(task => {
        const li = document.createElement("li");
        li.innerHTML = `
          <span class="${task.completed ? "completed" : ""}">
            ${task.text} <small style="color:#666">(${task.date || "No date"})</small>
          </span>
          <div class="task-buttons">
            <button class="done-btn" onclick="toggleTask('${task.id}')">${task.completed ? "Undo" : "Done"}</button>
            <button class="delete-btn" onclick="deleteTask('${task.id}')">Delete</button>
          </div>
        `;
        list.appendChild(li);
      });
    }

    async function addTask() {
      const text = document.getElementById("taskInput").value.trim();
      const date = document.getElementById("taskDate").value;
      if (!text) return alert("Please enter a task");

      try {
        const { data, error } = await client.from("todos").insert([{ task: text, date: date, status: false }]).select();
        if (error) throw error;

        const newTask = {
          id: data[0].id,
          text: data[0].task,
          date: data[0].date,
          completed: data[0].status
        };
        tasks.unshift(newTask);
      } catch (err) {
        console.warn("Supabase insert failed, saving locally", err);
        const localTask = {
          id: Date.now().toString(),
          text,
          date,
          completed: false
        };
        tasks.unshift(localTask);
      }

      localStorage.setItem("tasks", JSON.stringify(tasks));
      renderTasks();

      document.getElementById("taskInput").value = "";
      document.getElementById("taskDate").value = "";
    }

    async function toggleTask(id) {
      const task = tasks.find(t => t.id == id);
      task.completed = !task.completed;

      try {
        const { error } = await client.from("todos").update({ status: task.completed }).eq("id", id);
        if (error) throw error;
      } catch (err) {
        console.warn("Supabase update failed, saving locally", err);
      }

      localStorage.setItem("tasks", JSON.stringify(tasks));
      renderTasks();
    }

    async function deleteTask(id) {
      tasks = tasks.filter(t => t.id != id);

      try {
        const { error } = await client.from("todos").delete().eq("id", id);
        if (error) throw error;
      } catch (err) {
        console.warn("Supabase delete failed, local only", err);
      }

      localStorage.setItem("tasks", JSON.stringify(tasks));
      renderTasks();
    }

    fetchTasks();