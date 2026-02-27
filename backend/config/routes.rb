Rails.application.routes.draw do
  devise_for :users, controllers: {
    sessions: 'users/sessions',
    registrations: 'users/registrations'
  }

  get 'csrf', to: 'application#csrf'

  namespace :api do
    namespace :v1 do
      resources :notebooks
      resources :tags, only: [:index, :show, :update, :destroy]
      resources :notes do
        collection do
          get :search
        end
      end
      resources :reminders, only: [:index, :create, :destroy]
      resources :shortcuts, only: [:index, :create, :destroy]
    end
  end

  # Define your application routes per the DSL in https://guides.rubyonrails.org/routing.html

  # Reveal health status on /up that returns 200 if the app boots with no exceptions, otherwise 500.
  # Can be used by load balancers and uptime monitors to verify that the app is live.
  get "up" => "rails/health#show", as: :rails_health_check

  # Defines the root path route ("/")
  # root "posts#index"
end
