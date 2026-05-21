import { ref } from "vue";
import { defineStore } from "pinia";
import api from "@/api/https";

export const useTaskStore = defineStore("task", () => {
  let getTask = ref([]);

  const updateToApproved = async (task_id) => {
    try {
      const task = getTask.value.find((t) => t.id === task_id);
      if (task) task.status = "approved";
      await api.put(`/approved/${task_id}`);
    } catch (error) {
      console.log(error);
    }
  };

  const updateToRejected = async (task_id) => {
    try {
      const task = getTask.value.find((t) => t.id === task_id);
      if (task) task.status = "rejected";
      await api.put(`/rejected/${task_id}`);
    } catch (error) {
      console.log(error);
    }
  };

  const getTaskStore = async () => {
    try {
      const res = await api.get("/getTask");
      getTask.value = res.data.data;
    } catch (error) {
      console.log(error);
    }
  };

  const handleTaskUpdate = (data) => {
    const task = getTask.value.find((t) => t.id === data.id);

    if (task) Object.assign(task, data);
  };

  let getMyWorkspace = ref([]);
  let getTaskByTeam = ref([]);
  let getTeamByWorkspace = ref([]);
  let isTaskLoading = ref(false);
  let getTeamSection = ref([]);

  const normalizeTeams = (data) => {
    if (Array.isArray(data)) return data;
    if (Array.isArray(data?.teams)) return data.teams;
    return [];
  };

  const normalizeSections = (data) => {
    if (Array.isArray(data)) return data;
    if (Array.isArray(data?.sections)) return data.sections;
    return [];
  };

  const normalizeTasks = (data) => {
    if (Array.isArray(data)) return data;
    if (Array.isArray(data?.tasks)) return data.tasks;
    return [];
  };

  const logApiError = (label, error) => {
    console.error(label, {
      status: error.response?.status,
      data: error.response?.data,
      url: error.config?.url,
      method: error.config?.method,
    });
  };

  const getMyWorkspaceStore = async () => {
    try {
      const res = await api.get("/getMyWorkspace");
      getMyWorkspace.value = res.data.data;
      console.log(getMyWorkspace.value);
      return getMyWorkspace.value;
    } catch (error) {
      console.log(error);
      return [];
    }
  };

  const getTeamByWorkspaceStore = async (workspace_id) => {
    try {
      const res = await api.get(`/workspace/${workspace_id}/teams`);
      getTeamByWorkspace.value = normalizeTeams(res.data.data);
      return getTeamByWorkspace.value;
    } catch (error) {
      console.log(error);
      return [];
    }
  };

  const getTaskByTeamStore = async (workspace_id, team_id) => {
    console.log("getTaskByTeamStore params", { workspace_id, team_id });

    if (!workspace_id || !team_id) {
      console.log("getTaskByTeamStore skipped: missing workspace_id or team_id");
      getTaskByTeam.value = [];
      return [];
    }

    isTaskLoading.value = true;

    try {
      const url = `/workspace/${workspace_id}/team/${team_id}/tasks`;
      console.log("getTaskByTeamStore request", url);

      const res = await api.get(
        url,
      );
      console.log("getTaskByTeamStore response", res.data);

      const tasks = normalizeTasks(res.data.data);
      console.log("getTaskByTeamStore normalized tasks", tasks);

      getTaskByTeam.value = tasks;
      return getTaskByTeam.value;
    } catch (error) {
      logApiError("Failed to get tasks by team", error);
      getTaskByTeam.value = [];
      return [];
    } finally {
      isTaskLoading.value = false;
    }
  };

  const getTeamSectionStore = async (team_id) => {
    try {
      const res = await api.get(`/team/${team_id}/sections`);
      getTeamSection.value = normalizeSections(res.data.data);
      return getTeamSection.value;
    } catch (error) {
      console.log(error);
      getTeamSection.value = [];
      return [];
    }
  };

  return {
    updateToApproved,
    updateToRejected,
    getTask,
    getTaskStore,
    handleTaskUpdate,
    getMyWorkspace,
    getMyWorkspaceStore,
    getTaskByTeam,
    isTaskLoading,
    getTaskByTeamStore,
    getTeamByWorkspace,
    getTeamByWorkspaceStore,
    getTeamSection,
    getTeamSectionStore,
  };
});
