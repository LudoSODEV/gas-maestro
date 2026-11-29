<template>
	<div class="space-y-6">
		<div class="bg-white rounded-xl shadow-xs border border-slate-200 p-6">
			<div class="flex items-center justify-between mb-4">
				<div>
					<h2 class="text-lg font-bold text-slate-900">Propriétés utilisateur (UserProperties)</h2>
					<p class="text-sm text-slate-500">Affichage et gestion des propriétés utilisateur Google Apps Script.</p>
				</div>
				<div class="flex items-center gap-2">
					<button @click="loadProperties" 
							class="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-sm font-medium transition-colors">
						Actualiser
					</button>
					<button @click="showAddModal = true" 
							class="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-medium transition-colors shadow-xs">
						+ Ajouter / Modifier
					</button>
				</div>
			</div>

			<!-- Properties Table -->
			<div v-if="loading" class="py-12 text-center text-slate-500">
				Chargement des propriétés...
			</div>
			<div v-else-if="Object.keys(properties).length === 0" class="py-12 text-center text-slate-500 bg-slate-50 rounded-lg border border-dashed border-slate-300">
				Aucune propriété utilisateur enregistrée.
			</div>
			<div v-else class="overflow-x-auto rounded-lg border border-slate-200">
				<table class="w-full text-left border-collapse">
					<thead>
						<tr class="bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-600 border-b border-slate-200">
							<th class="px-4 py-3">Clé</th>
							<th class="px-4 py-3">Valeur</th>
							<th class="px-4 py-3 text-right">Actions</th>
						</tr>
					</thead>
					<tbody class="divide-y divide-slate-200 text-sm">
						<tr v-for="(val, key) in properties" :key="key" class="hover:bg-slate-50/50">
							<td class="px-4 py-3 font-mono font-medium text-blue-600">{{ key }}</td>
							<td class="px-4 py-3 font-mono text-slate-700 break-all max-w-md">
								<div class="max-h-24 overflow-y-auto whitespace-pre-wrap">{{ val }}</div>
							</td>
							<td class="px-4 py-3 text-right space-x-2">
								<button @click="editProperty(String(key), String(val))" 
										class="text-blue-600 hover:text-blue-800 font-medium text-xs">
									Modifier
								</button>
								<button @click="deleteProperty(String(key))" 
										class="text-red-600 hover:text-red-800 font-medium text-xs">
									Supprimer
								</button>
							</td>
						</tr>
					</tbody>
				</table>
			</div>
		</div>

		<!-- Add / Edit Modal -->
		<div v-if="showAddModal" class="fixed inset-0 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center z-50 p-4">
			<div class="bg-white rounded-xl shadow-2xl max-w-md w-full p-6 space-y-4">
				<h3 class="text-lg font-bold text-slate-900">
					{{ isEditing ? 'Modifier la propriété' : 'Ajouter une propriété' }}
				</h3>
				<div>
					<label class="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1">Clé</label>
					<input v-model="formKey" 
						   :disabled="isEditing"
						   type="text" 
						   class="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm font-mono focus:ring-2 focus:ring-blue-500 focus:outline-none disabled:bg-slate-100" 
						   placeholder="MAESTRO_..." />
				</div>
				<div>
					<label class="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1">Valeur</label>
					<textarea v-model="formValue" 
							  rows="4"
							  class="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm font-mono focus:ring-2 focus:ring-blue-500 focus:outline-none" 
							  placeholder="Valeur de la propriété..."></textarea>
				</div>
				<div class="flex justify-end gap-3 pt-2">
					<button @click="closeModal" 
							class="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-sm font-medium">
						Annuler
					</button>
					<button @click="saveProperty" 
							class="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-medium shadow-xs">
						Enregistrer
					</button>
				</div>
			</div>
		</div>
	</div>
</template>

<script lang="ts">
import { ref, onMounted } from 'vue'
import { googleRun } from '../constants'

export default {
	name: 'Debug',
	setup()
	{
		const properties = ref<Record<string, string>>({})
		const loading = ref(true)
		const showAddModal = ref(false)
		const isEditing = ref(false)
		const formKey = ref('')
		const formValue = ref('')

		const loadProperties = () =>
		{
			loading.value = true
			googleRun()
				.withSuccessHandler((props: Record<string, string>) =>
				{
					properties.value = props || {}
					loading.value = false
				})
				.withFailureHandler(() =>
				{
					loading.value = false
				})
				.Maestro_getUserProperties()
		}

		const editProperty = (key: string, val: string) =>
		{
			isEditing.value = true
			formKey.value = key
			formValue.value = val
			showAddModal.value = true
		}

		const closeModal = () =>
		{
			showAddModal.value = false
			isEditing.value = false
			formKey.value = ''
			formValue.value = ''
		}

		const saveProperty = () =>
		{
			if (!formKey.value.trim())
			{
				return
			}
			googleRun()
				.withSuccessHandler((res: any) =>
				{
					if (res && res.properties)
					{
						properties.value = res.properties
					}
					else
					{
						loadProperties()
					}
					closeModal()
				})
				.withFailureHandler((err: any) =>
				{
					alert('Erreur: ' + (err.message || err))
				})
				.Maestro_setUserProperty(formKey.value.trim(), formValue.value)
		}

		const deleteProperty = (key: string) =>
		{
			if (!confirm(`Supprimer la propriété "${key}" ?`))
			{
				return
			}
			googleRun()
				.withSuccessHandler((res: any) =>
				{
					if (res && res.properties)
					{
						properties.value = res.properties
					}
					else
					{
						loadProperties()
					}
				})
				.withFailureHandler((err: any) =>
				{
					alert('Erreur: ' + (err.message || err))
				})
				.Maestro_deleteProperty(key)
		}

		onMounted(() =>
		{
			loadProperties()
		})

		return {
			properties,
			loading,
			showAddModal,
			isEditing,
			formKey,
			formValue,
			loadProperties,
			editProperty,
			closeModal,
			saveProperty,
			deleteProperty
		}
	}
}
</script>
